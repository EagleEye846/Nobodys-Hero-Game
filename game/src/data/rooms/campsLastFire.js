// THE LAST FIRE: the sixth camp, the child's, and the last before the ember lands. A hollow
// under a great leaning slab of rock (the wedge that juts down into the north of the room), out of
// the wind. Against the rock, a blanket patched in three colours (linen, tan and plum, the same
// as her tent at the foot of the great stair) thrown over a stick for a shelter, and pinned to it
// her list. In front, a ring of white pebbles round a fire long out, and the save crystal in it.
// the_last_fire: Bramble reads the list; Ves, for once, says almost nothing. East of the hollow
// the ground starts to crack and glow. No monsters. (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble
//   O  boulder   T  burnt tree   b / B  rock step and shelf (12 / 24 high)   *  a hot crack (solid)

export const CAMPS_LAST_FIRE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'camps_last_fire',
  // The room's name, for the Room Editor.
  name: "THE LAST FIRE",
  // Drawn and lit as the Ash Road, with its own title card (THE OLD CAMPS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'camps',
  // "A Pocketful at a Time" (src/data/music/lastFireTheme.js): her own song, a child's tune on a
  // music box and a whistle, with "Six Stones" (the other five camps' song) far back in it. (draft)
  music: 'lastFire',
  ambience: 'ash_waste',
  weather: 'ash_warm',
  vesWell: true,
  // Warmer and redder the further east the camps go (src/overworld/lamplight.js).
  lamplight: { tint: '64, 26, 16' },

  tiles: [
    '################################',
    '########WWWW#############WWWW###',
    '######WW....W###########W....WW#',
    '#####W.......W#########W.......#',
    '####W.........WW#####WW........#',
    '###W......,.....W###W...,.....*#',
    '##W...,..........###......*....#',
    '##....,....,.....WWW...,.......W',
    'WW.,,,,,,..........,...........:',
    '::.,,,,,,............,.........:',
    '::.,,,,,...,.....,...,.*......##',
    '##..,,,.........,...,,,,,...*.##',
    '###....,............,,,,,,....##',
    '####....,,,,,,......,,,,,..#####',
    '######..,,,,,,......,.,,..######',
    '#########.,,..........##########',
    '############.......#############',
    '################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 9 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'camps_singing_bowl', spawn: { x: 28, y: 13 } },
    // (draft, 24 Nov 2026) On east, down off the high ground into the Ashwater (area 6): the falling road.
    // (It was the ember lands' ash line; the Flint Pits' last room now comes out there.)
    { x: 31, y: 8, w: 1, h: 2, to: 'rv_falling_road', spawn: { x: 1, y: 3 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) The old banter at the east edge is an optional look now (Z on the warm ground at 26,8).
    // Into the hollow under the slab.
    { x: 7, y: 2, w: 1, h: 13, scene: 'the_last_fire' },
  ],

  // Things you can press Z on. `text` names a section of interactions/last_camp.txt.
  textFile: 'interactions/last_camp.txt',
  props: [
    // The shelter first, then the slab leaning over it (drawn after, so its shadow lies on the blanket).
    { sprite: 'lc_big_shelter', x: 12, y: 6, text: 'shelter' },
    { sprite: 'lc_leaning_slab', x: 14, y: 7, walkable: true, text: 'slab_face' },
    { sprite: 'lc_pebble_ring', x: 13, y: 9, flat: true, walkable: true, glow: [{ dy: -5, pool: 52, strength: 0.32, flicker: 0.45, color: '255, 120, 44' }, { dy: -6, bloom: 5, strength: 0.55, flicker: 0.6, color: '255, 96, 32' }] },
    { sprite: 'savepoint', x: 13, y: 9, save: true },
    // (draft, 28 Nov 2026) The updraft (travel, `last_fire`; you travel from a save point).
    { sprite: 'travel_draft', x: 13, y: 10, travel: 'last_fire', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    { sprite: 'lc_scorch_b', x: 22, y: 9, flat: true, walkable: true },
    // (draft, 27 Nov 2026) A scorched patch of warm ground at the east edge, where the cracks start. After the
    // last fire, the first Z on it plays banter_not_yet (optional: Bramble feels the ground, unties Haddock's
    // bell, looks at it, and ties it back on). Before and after, it reads as the warm ground.
    { sprite: 'lc_scorch', x: 26, y: 8, flat: true, walkable: true, text: 'warm_ground', until: 'the_last_fire' },
    { sprite: 'lc_scorch', x: 26, y: 8, flat: true, walkable: true, text: 'warm_ground', notice: true, playScene: 'banter_not_yet', after: 'the_last_fire', until: 'banter_not_yet' },
    { sprite: 'lc_scorch', x: 26, y: 8, flat: true, walkable: true, text: 'warm_ground', after: 'banter_not_yet' },
    { sprite: 'lc_tuft', x: 4, y: 11, walkable: true },
    { sprite: 'lc_tuft_b', x: 25, y: 13, walkable: true },
    { sprite: 'al_stalks', x: 5, y: 13, text: 'lc_stalks' },
    { sprite: 'al_snag_tree', x: 21, y: 14, text: 'lc_tree' },
    { sprite: 'al_dune_a', x: 16, y: 14, flat: true, walkable: true },
    // The red glow to the east, where the way goes on.
    { sprite: 'lc_glow', x: 31, y: 5, walkable: true, flat: true, glow: [{ dy: -4, pool: 130, strength: 0.4, flicker: 0.14, color: '255, 64, 24' }] },
    { sprite: 'lc_glow', x: 30, y: 14, walkable: true, flat: true, glow: [{ dy: -4, pool: 110, strength: 0.32, flicker: 0.14, color: '255, 70, 30' }] },
  ],
  tileTexts: { '#': 'lc_rock', W: 'lc_rock', O: 'lc_boulder', T: 'lc_tree', b: 'lc_ledge', B: 'lc_ledge', '*': 'lc_crack', ',': 'warm_ground' },

  // None.
  npcs: [
  ],
};
