// THE LAST SHELTER: a hollow out of the wind under a roof of old black scales propped one on another.
// Somebody laid a fire in it, a ring of stones and a cone of rails and peat, and never lit it. A save
// crystal. `the_last_shelter` (the trigger at x 6): a quiet Ves and Bramble beat before the bridge. Bramble
// lights the fire (26 Nov 2026), and it burns from then on. No monsters, no puzzle.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_LAST_SHELTER = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_last_shelter',
  // The room's name, for the Room Editor.
  name: "THE LAST SHELTER",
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
  breathing: { every: 7, phase: 6, strength: 0.8 },

  tiles: [
    '##############################',
    '########WWWWWWWWWWWW##########',
    '#####WWW............WWWWW#####',
    '###WW.......................W#',
    '##W.........................W#',
    '#W...........................#',
    '#............................#',
    '#............................#',
    '#............................#',
    '..............................',
    '..............................',
    '#............................#',
    '#............................#',
    '#W..........................W#',
    '##W........................W##',
    '####WWW..................WWW##',
    '#######WWWWWWWWWWWWWWWWWW#####',
    '##############################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'bh_the_cracks', spawn: { x: 41, y: 11 } },
    { x: 29, y: 9, w: 1, h: 2, to: 'bh_bellows_pass', spawn: { x: 1, y: 5 } },
  ],

  // (27 Nov 2026) No scenes on the floor any more: the laid fire is an optional look (Z on it, below).
  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    // The roof of scales along the back of the hollow.
    { sprite: 'el_scale_leanto', x: 11, y: 6, text: 'scale_roof' },
    { sprite: 'el_scale_leanto', x: 13, y: 6, text: 'scale_roof' },
    { sprite: 'el_scale_leanto', x: 15, y: 6, text: 'scale_roof' },
    // (draft, 26 Nov 2026) Bramble lights it in the_last_shelter; it burns from then on.
    // (27 Nov 2026) Optional: Z on it plays the_last_shelter.
    { sprite: 'bh_laid_fire', x: 14, y: 9, text: 'laid_fire', notice: true, playScene: 'the_last_shelter', until: 'the_last_shelter' },
    { sprite: 'bh_laid_fire_lit', x: 14, y: 9, text: 'lit_fire', after: 'the_last_shelter', animation: 'bh_laid_fire_lit', speed: 0.14, glow: [{ dy: -8, bloom: 16, strength: 0.65, flicker: 1, color: '255, 128, 48' }, { dy: -3, pool: 56, strength: 0.55, flicker: 0.8, color: '255, 128, 48' }] },
    { sprite: 'savepoint', x: 9, y: 8, save: true },
    { sprite: 'cl6_fireweed_b', x: 21, y: 12, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'el_skin', x: 15, y: 2, decor: true },
    { sprite: 'sr_stump', x: 20, y: 3, decor: true },
    { sprite: 'cl6_fireweed', x: 19, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 18, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 24, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 21, y: 3, walkable: true, decor: true },
    { sprite: 'el_glass', x: 21, y: 4, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },
};
