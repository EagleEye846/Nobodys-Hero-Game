// THE BLOWHOLES: a valley crossed by long cracks. (draft, reworked 29 Nov 2026: vents AND ash, linked)
//   1. The first crack (x 10) blows steady: a wall of heat till Ves gusts it down. Walk through.
//   2. The second (x 19) breathes on its own, up and down. There's a heap of ash west of it. Blow the heap east
//      while the crack is DOWN and the wind carries the ash right through to the far side of it; blow it while
//      the crack is up and the heat stops the wind, the ash drops in front of it, and you try again.
//   3. Cross the breathing crack yourself in its rest.
//   4. The third, the long one (x 24), is open fire from wall to wall (no vent: a crack of the ash kind). Blow the
//      heap on into it: that tile is smothered, and it's the only way over. The wind post by the heap lays the ash
//      back where it started if it ends up somewhere useless.
// A tinderwolf works the south between the second crack and the third; a bay in the north wall, past the long
// crack, has a puffscale and a purse.
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_BREATH_VENTS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_breath_vents',
  // The room's name, for the Room Editor.
  name: "THE BLOWHOLES",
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
  breathing: { every: 13, phase: 11, strength: 1 },

  tiles: [
    '######################################',
    '#####################...*..###########',
    '###################WW...*..WW#########',
    '##WWWWWWWWWWWWWWWWWWW...*..WWWWWWWWW##',
    '#W.....*................*.....*.....W#',
    '#.....................,.*............#',
    '#..,....................*............#',
    '#.......................*............#',
    '#.......,...............*............#',
    '........................*.............',
    '........................*.............',
    '#.......................*............#',
    '#..............,........*............#',
    '#.......................*...........,#',
    '#W....*.................*.....*.....W#',
    '##WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
    '######################################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'bh_wallow', spawn: { x: 38, y: 16 } },
    { x: 37, y: 9, w: 1, h: 2, to: 'bh_drove_road', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    // The steady crack (x 10).
    { sprite: 'el_vent', x: 10, y: 4, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 5, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 6, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 7, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 8, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 9, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 10, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 11, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 12, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 13, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    { sprite: 'el_vent', x: 10, y: 14, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'steady' }, text: 'vent' },
    // The breathing crack (x 19): up 2.6 s, down 2.4 s.
    { sprite: 'el_vent', x: 19, y: 4, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 5, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 6, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 7, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 8, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 9, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 10, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 11, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 12, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 13, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 19, y: 14, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'breathing', cycle: [2.6, 2.4] }, text: 'vent' },
    // (29 Nov 2026) The long crack (x 24) is open fire all the way across now, the bay too. One heap of ash, west of
    // the breathing crack: blow it east while that crack is down and the wind carries it through to the far side;
    // blow it on again into the long crack, and that's the one way over. Blown while the crack is up, the wind stops
    // at the heat and the ash piles up in front of it (blow it again when it's down). The wind post puts it back.
    { sprite: 'ar_drift', x: 15, y: 9, heap: 1, text: 'heap' },
    { sprite: 'ar_windpost', x: 13, y: 5, text: 'windpost', ashReset: true, animation: 'ar_windpost', speed: 0.35 },
    { sprite: 'gold_pouch', x: 26, y: 1, text: 'bay_pouch', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fumarole', x: 34, y: 13, animation: 'cl6_fumarole', speed: 0.25, decor: true },
    { sprite: 'cl6_obsidian', x: 4, y: 13, decor: true },
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    // Between the breathing crack and the long one, down by the south wall, off the heap's line (row 9); and up in the bay.
    { enemy: 'tinderwolf', x: 21, y: 13, patrol: [20, 22], behaviour: 'patrol' },
    { enemy: 'puffscale', x: 22, y: 2, patrol: [21, 25], behaviour: 'patrol' },
  ],
};
