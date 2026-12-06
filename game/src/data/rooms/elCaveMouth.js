// THE CAVE MOUTH: a long ledge along the foot of the mountain, a save crystal where you come in, and up
// a step and a shelf at the east end, a higher ledge that runs back west to the cave: a great arch of
// black rock, dark all the way in, and far in, the light of a fire, coming and going like breath. The ground in front of it is
// glassed in streaks of that colour. The music stops here. The BOSS TRIGGER is the strip across the
// upper ledge at x 24 (rows 6-10): `dragon_wakes` (Ferris's challenge and his fight; the dragon takes him
// half way, and `ferris_taken` goes on into the Cinderwyrm's fight: src/data/scenes/dragonWakes.js). From the save to the
// trigger is a walk of about eight seconds. No monsters.
// (draft, 23 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const EL_CAVE_MOUTH = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_cave_mouth',
  // The room's name, for the Room Editor.
  name: "THE CAVE MOUTH",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: null,
  ambience: 'ash_waste',
  weather: { kind: 'ash_warm', flakes: 0.35, haze: 0.85, gusts: 0.3, embers: 0.8, warm: 0.8, fall: 0.5 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },

  tiles: [
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '##########WWWWWWWWWWWWWWWW##########',
    '########WW................WWW#######',
    '######WW.....................WW#####',
    '#####W.........................W####',
    '######..........................W###',
    '######.........................b####',
    '#######WWWWWWWWWWWWWWWWWWWWWWWWB####',
    '##############################BB####',
    '#######WWWWWWWWWWWWWWWWWWWWWWWbW####',
    'WWWWWWW.........................WW##',
    '...............................,..##',
    '..................................##',
    '#.................................##',
    '#................................###',
    '###....................#############',
    '####################################',
    '####################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 15 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 15, w: 1, h: 2, to: 'el_chalk_scale', spawn: { x: 30, y: 7 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // THE BOSS TRIGGER: across the upper ledge, before the mouth.
    { x: 24, y: 6, w: 1, h: 5, scene: 'dragon_wakes' },
    // (draft, 24 Nov 2026) Chapter 6's ending: after the Cinderwyrm, walking back along the upper ledge to the step
    // down, the way home (src/data/scenes/theWayHome.js) takes you back to Hearth at dawn (home_east_drifts).
    { x: 28, y: 7, w: 1, h: 4, scene: 'the_way_home', after: 'dragon_beaten' },
  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // The save crystal: the last one before the cave.
    { sprite: 'savepoint', x: 3, y: 16, save: true },
    // The mouth.
    { sprite: 'el_cave_mouth', x: 15, y: 6, text: 'cave_mouth', animation: 'el_cave_mouth', speed: 0.9 },
    // (draft, 27 Nov 2026) Ferris, already waiting on the ledge with his back to the dark, so he's there to be seen
    // as you come up rather than appearing when dragon_wakes starts (its actor plays him: cast 'tatter').
    { sprite: 'hd_tatter', x: 21, y: 8, cast: 'tatter', animation: 'hd_tatter', speed: 0.3, decor: true, until: 'dragon_wakes' },
    // The ground glassed in front of it.
    { sprite: 'el_glass', x: 13, y: 8, flat: true, walkable: true, text: 'glass' },
    { sprite: 'el_glass_b', x: 19, y: 9, flat: true, walkable: true, text: 'glass' },
    { sprite: 'el_glass', x: 9, y: 10, flat: true, walkable: true, text: 'glass' },
    { sprite: 'el_glass_b', x: 22, y: 7, flat: true, walkable: true, text: 'glass' },
    { sprite: 'el_scale_b', x: 27, y: 17, text: 'scale' },
    { sprite: 'lc_glow', x: 17, y: 6, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 140, 50' }] },
    { sprite: 'lc_glow', x: 31, y: 14, walkable: true, flat: true, glow: [{ dy: -4, pool: 100, strength: 0.26, flicker: 0.14, color: '255, 70, 24' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // kept bare and quiet before the cave: a smoking cone by the way in, basalt stubs along the lower ledge's
    // south edge, a little fireweed. Nothing on the upper ledge.
    { sprite: 'cl6_fumarole', x: 8, y: 14, animation: 'cl6_fumarole', speed: 0.25, text: 'cl6_fumarole_cave' },
    { sprite: 'cl6_basalt_stubs', x: 19, y: 19, decor: true },
    { sprite: 'cl6_fireweed', x: 10, y: 18, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 22, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 14, y: 17, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 27, y: 18, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'el_chasm', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // None.
  npcs: [

  ],
};
