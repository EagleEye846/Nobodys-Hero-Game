// THE WAYSTATION: an old stopping-place on the road, roofless, its back wall standing and its
// front gone, the cobbles of its floor swept by the wind. A save point inside, a cold fire, a bench.
// By the doorway, a lantern hook with no lantern on it (a quiet sign that somebody tidy passed this
// way not long ago; never more than that). waystation_talk: Ves and Bramble, the ledger and the
// word "found". PUZZLE-FREE, no monsters (a save room).
// (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   q  bare seabed sand
//   ~  a pool (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const ASH_WAYSTATION = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ash_waystation',
  // The room's name, for the Room Editor.
  name: 'THE WAYSTATION',
  // The region it's in (src/data/areas.js): the title card, the look and the battle background.
  area: 'ashroad',
  // "Footprints Fill In" (src/data/music/ashTheme.js), and the sounds of the place under it.
  music: 'ash',
  ambience: 'ash_waste',
  weather: 'ash',
  vesWell: true,

  tiles: [
    '##############################',
    '########WWWWWWWWWWWWW#########',
    '######WWRRRRRXXRRRRRRWWWWWWWW#',
    '#WWWWW..RXXXXXXXXXXXR........#',
    '#...T..,RXXXXXXXXXXXR.....J..#',
    '#...,...fXXXXXXXXXXXf.,.....,#',
    'W,......,.,,......,.....,....W',
    '::::::::::::::::::::::::::::::',
    '::::::::::::::::::::::::::::::',
    '#.....,................,...WR#',
    '#....,......................,#',
    '#..O....,..............,.T...#',
    '##............,..........,...#',
    '#########....###..,...O#######',
    '#########R...###R#,,.#########',
    '##############################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 7 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 7, w: 1, h: 2, to: 'ash_storm_flats', spawn: { x: 44, y: 9 } },
    { x: 29, y: 7, w: 1, h: 2, to: 'ash_drift_cut', spawn: { x: 1, y: 8 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) The three talks here are optional looks now (props below): banter_swept_corner at the
    // milestone (4,10), banter_stubborn_prints at the trough (24,10), waystation_talk at the cold fire (11,4).
    // Bramble's rags: all five, off the spare cairns along the road (optional), tied into a pennant. A band
    // right across the room at x 6 (rows 3-12), so you can't go round it.
    { x: 6, y: 3, w: 1, h: 10, scene: 'bramble_rags', gear: ['ash_rag_1', 'ash_rag_2', 'ash_rag_3', 'ash_rag_4', 'ash_rag_5'] },
  ],

  // Things you can press Z on. `text` names a section of this room's text file. Heaps of ash
  // (`heap`), the wind post (`ashReset`) and things `buried` under a heap: see src/overworld/ashRoad.js.
  textFile: 'interactions/ashroad.txt',
  props: [
    { sprite: 'savepoint', x: 14, y: 4, save: true },
    { sprite: 'campfire_cold', x: 11, y: 4, text: 'way_fire', after: 'waystation_talk' },
    // (draft, 27 Nov 2026) Optional: Z on the cold fire plays waystation_talk (Bramble writes "found" in its ash).
    { sprite: 'campfire_cold', x: 11, y: 4, text: 'way_fire', notice: true, playScene: 'waystation_talk', until: 'waystation_talk' },
    { sprite: 'bench', x: 17, y: 4, text: 'way_bench' },
    { sprite: 'ar_hook_post', x: 21, y: 5, text: 'way_hook' },
    { sprite: 'ar_signpost', x: 24, y: 5, text: 'way_sign' },
    { sprite: 'ar_milestone', x: 4, y: 10, text: 'milestone_near', after: 'banter_swept_corner' },
    // (draft, 27 Nov 2026) Optional: Z on the milestone in the swept corner plays banter_swept_corner.
    { sprite: 'ar_milestone', x: 4, y: 10, text: 'milestone_near', notice: true, playScene: 'banter_swept_corner', until: 'banter_swept_corner' },
    { sprite: 'col_flower_marigold', x: 27, y: 12, walkable: true, flat: true, gives: 'flower_marigold', taken: { gone: true } },
    // The life pass (14 November 2026): signs of old life, things to look at, depth.
    { sprite: 'al_hedgehog', x: 16, y: 5, npc: 'gorse', animation: 'al_hedgehog', speed: 0.7 },
    { sprite: 'al_salvage', x: 18, y: 5, text: 'way_salvage' },
    { sprite: 'al_trough', x: 24, y: 10, text: 'way_trough', after: 'banter_stubborn_prints' },
    // (draft, 27 Nov 2026) Optional: Z on the trough, by the small prints, plays banter_stubborn_prints.
    { sprite: 'al_trough', x: 24, y: 10, text: 'way_trough', notice: true, playScene: 'banter_stubborn_prints', until: 'banter_stubborn_prints' },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_stump_shoot', x: 20, y: 12, decor: true },
    { sprite: 'cl6_post', x: 5, y: 12, decor: true },
    { sprite: 'cl6_feathers', x: 12, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 24, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 26, y: 11, walkable: true, flat: true, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak past the shelter, a snag in the north-west nook, a fallen trunk filling the south bay
    // and a log still burning by the west door, green round about.
    { sprite: 'cl6_great_snag', x: 22, y: 4, decor: true },
    { sprite: 'cl6_fern', x: 28, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_crow', x: 24, y: 9, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_green_patch', x: 10, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 2, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 16, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_fallen_trunk', x: 11, y: 14, text: 'cl6_trunk_bay' },
    { sprite: 'cl6_ember_log', x: 9, y: 12, animation: 'cl6_ember_log', speed: 0.3, glow: [{ dy: -6, bloom: 12, strength: 0.5, flicker: 0.8, color: '255, 128, 48' }, { dy: -2, pool: 40, strength: 0.4, flicker: 0.6, color: '255, 128, 48' }], decor: true },
    { sprite: 'cl6_lean_snag', x: 6, y: 3, decor: true },
    { sprite: 'cl6_fern', x: 13, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 26, y: 12, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": 'ash_rock', W: 'ash_rock', O: 'ash_boulder', T: 'burnt_tree', R: 'way_wall', f: 'way_wall', X: 'way_floor' },

  // None: a save room.
  npcs: [
  ],
};
