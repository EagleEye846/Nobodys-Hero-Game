// THE GOAT'S CRAG: the fourth camp, at the top of a crag, tier on tier of rock. The goat's
// hoofprints go up a path of ledges ahead of you: a step (b), along a ledge (B), and up, three
// times, east then west then west again. At the top, the lookout: the goat's bell on a root, the
// round hollow it slept in, a shrub nibbled bare, and the view east, where the grey turns red at
// the edge of everything (the_goats_lookout). In at the foot (west), out at the top (east).
// The area's one jump climb. No monsters. A purse at the dead end of the middle ledge. (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble
//   O  boulder   T  burnt tree   b / B  rock step and shelf (12 / 24 high)   *  a hot crack (solid)

export const CAMPS_GOAT_CRAG = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'camps_goat_crag',
  // The room's name, for the Room Editor.
  name: "THE GOAT'S CRAG",
  // Drawn and lit as the Ash Road, with its own title card (THE OLD CAMPS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'camps',
  // "Six Stones" (src/data/music/lastCampTheme.js): six notes laid one on another, each on its
  // own instrument, very quiet; the same song all through the six old camps. And the wind under it.
  music: 'lastCamp',
  ambience: 'ash_waste',
  weather: 'ash_warm',
  vesWell: true,
  // Warmer and redder the further east the camps go (src/overworld/lamplight.js).
  lamplight: { tint: '52, 28, 20' },

  tiles: [
    '##########################',
    '#########B################',
    '#####WWWWBWWWWWWWWWW######',
    '####W....b..........WWW###',
    '###W.....,,,...........WWW',
    '###.....,,,,,,..,.........',
    '###..T..,,,,,......,......',
    '####..........,.......####',
    '####BWWWW#################',
    '####BBBBB#################',
    '###WWWWWbWWWWWWWWWWWWWW###',
    '##W.........,...,,,,,..W##',
    '##.....,.......,,,,,,,..##',
    '##.......,......,,,,,O..##',
    '###..O..........,.......##',
    '################BWWWWWWW##',
    '################BBBBBBBB##',
    '##WWWWWWWWWWWWWWWWWWWWbW##',
    '#W....,,,,,...........,.W#',
    '#....,,,,,,,.............#',
    '#....,,,,,,.........,....#',
    '##..O.........,..........#',
    '####WWWWB#################',
    '####BBBBB#################',
    '###WbWWWWWWWWWWWWWWWWWW###',
    '##W.........,..,,......###',
    'WW.....,.....,,,,,,....W##',
    '::..........,,,,,,,,,...##',
    ':::......,....,,,,,,....##',
    '##..........O....,......##',
    '####..,.............######',
    '#########.......##########',
    '##########################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 27 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 27, w: 1, h: 2, to: 'camps_two_trees', spawn: { x: 30, y: 13 } },
    { x: 25, y: 5, w: 1, h: 2, to: 'camps_singing_bowl', spawn: { x: 1, y: 10 } },
    // (draft, 23 Nov 2026) Up the goat's own way (a step at 9,3, the cleft at 9,2) and in at the top of the
    // cleft (9,1): the Goat's Larder (secret_goat_larder). Nobody in the party mentions it.
    { x: 9, y: 1, w: 1, h: 1, to: 'secret_goat_larder', spawn: { x: 7, y: 9 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) The banter on the middle ledge is an optional look now (the goat's prints at the foot of
    // the next climb, 22,18).
    // Up onto the top tier from the last ledge.
    { x: 3, y: 3, w: 7, h: 5, scene: 'the_goats_lookout' },
  ],

  // Things you can press Z on. `text` names a section of interactions/last_camp.txt.
  textFile: 'interactions/last_camp.txt',
  props: [
    // The goat's way up: its hoofprints on each climb.
    { sprite: 'lc_hoofprints', x: 6, y: 23, flat: true, walkable: true, text: 'hoofprints' },
    { sprite: 'lc_hoofprints', x: 19, y: 16, flat: true, walkable: true, text: 'hoofprints' },
    // (draft, 27 Nov 2026) More prints at the foot of the next climb, on the middle ledge. The first Z on them
    // plays banter_a_stair (optional: Bramble doesn't like heights, is told it's a stair, is fine, and then
    // looks up at how much stair there is). After it, the usual words.
    { sprite: 'lc_hoofprints', x: 22, y: 18, flat: true, walkable: true, text: 'hoofprints', notice: true, playScene: 'banter_a_stair', until: 'banter_a_stair' },
    { sprite: 'lc_hoofprints', x: 22, y: 18, flat: true, walkable: true, text: 'hoofprints', after: 'banter_a_stair' },
    { sprite: 'lc_hoofprints', x: 6, y: 9, flat: true, walkable: true, text: 'hoofprints' },
    { sprite: 'gold_pouch', x: 23, y: 16, text: 'crag_purse', gold: 165, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The goat's camp at the top.
    { sprite: 'lc_goat_hollow', x: 15, y: 3, flat: true, walkable: true, text: 'goat_hollow' },
    { sprite: 'lc_goat_bell', x: 19, y: 4, text: 'goat_bell', sound: 'clink' },
    { sprite: 'lc_nibbled_shrub', x: 11, y: 6, text: 'nibbled_shrub' },
    { sprite: 'lc_goat_stone', x: 22, y: 4, text: 'goat_stone' },
    // (draft, 28 Nov 2026) Ferris, up on the rocks over the lookout, looking at the red: there as you come up, so he
    // doesn't pop in when the_goats_lookout starts (the scene's actor plays him: cast 'tatter'). Gone after it.
    { sprite: 'hd_tatter', x: 21, y: 2, cast: 'tatter', animation: 'hd_tatter', speed: 0.3, decor: true, walkable: true, until: 'the_goats_lookout' },
    // And the scholar's tea, where he drops it in that scene: only if he took it (ferris_at_the_helm), and only
    // once the scene has played. Picked up, it's gone.
    { sprite: 'lc_tea_tin', x: 20, y: 6, text: 'tea_tin', gives: 'scholars_tea', notice: true, afterAll: ['ferris_at_the_helm', 'the_goats_lookout'], taken: { gone: true } },
    // (draft, 23 Nov 2026) A SECRET (notes/docs/secrets-ch6-2026-11-23.md): the goat's own way on, west of its
    // hollow. A smaller run of hoofprints leaves the lookout the other way, to the foot of the rock, where a
    // step (9,3) and a cleft in the face (9,2) go up to a crack nobody but a goat would try (9,1). White
    // hair is caught on the rock at the top of it.
    { sprite: 'lc_hoofprints', x: 9, y: 4, flat: true, walkable: true, text: 'cleft_prints' },
    { sprite: 'lc_hoofprints', x: 11, y: 4, flat: true, walkable: true, text: 'cleft_prints' },
    { sprite: 'sx_goat_tuft', x: 10, y: 2, flat: true, walkable: true, decor: true },
    { sprite: 'lc_tuft', x: 17, y: 6, walkable: true },
    { sprite: 'lc_tuft_b', x: 6, y: 20, walkable: true },
    { sprite: 'lc_scorch', x: 13, y: 27, flat: true, walkable: true },
    // The lower tiers.
    { sprite: 'al_snag', x: 20, y: 20, text: 'lc_tree' },
    { sprite: 'al_stalks', x: 5, y: 12, text: 'lc_stalks' },
    { sprite: 'al_log', x: 15, y: 29, text: 'lc_log' },
    // The red glow on the far skyline, beyond the top of the crag.
    { sprite: 'lc_glow', x: 21, y: 1, walkable: true, flat: true, glow: [{ dy: -4, pool: 150, strength: 0.42, flicker: 0.12, color: '255, 64, 24' }] },
    { sprite: 'lc_glow', x: 9, y: 0, walkable: true, flat: true, glow: [{ dy: 0, pool: 120, strength: 0.3, flicker: 0.1, color: '255, 70, 30' }] },
  ],
  tileTexts: { '#': 'lc_rock', W: 'lc_rock', O: 'lc_boulder', T: 'lc_tree', b: 'lc_ledge', B: 'lc_ledge' },

  // None.
  npcs: [
  ],
};
