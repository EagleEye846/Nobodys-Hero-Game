// THE KNIGHT'S RISE: the first of the six old camps on the road east (Chapter 6, area 4), and the
// oldest. A narrow gully up out of the buried woods opens onto a bare round rise where the wind drops.
// The knight's camp, his alone, under the big burnt tree to the north-east: his great helm used as a
// cooking pot, sunk in the ash nearly to its rim; the long hollow he slept in, nearly filled in; his
// pennant. The six never met (Patrick, 23 Nov 2026), so there's no cairn and nothing of anyone else's.
// Off the road on the way out east, the boy's little pile of flat stones with a sweet wrapper under it,
// older than the camp (a quiet find, wrapper_pile). the_oldest_camp plays as you come up out of the
// gully. PUZZLE-FREE, no monsters. Small boots that never fill in cross the rise and go away east
// (Ferris's, never named here). (draft)
// (draft, 28 Nov 2026) Ferris himself is in the_oldest_camp now, kneeling by the helm: his third appearance.
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble
//   O  boulder   T  burnt tree   b / B  rock step and shelf (12 / 24 high)   *  a hot crack (solid)

export const CAMPS_CAIRN = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'camps_cairn',
  // The room's name, for the Room Editor.
  name: "THE KNIGHT'S RISE",
  // Drawn and lit as the Ash Road, with its own title card (THE OLD CAMPS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'camps',
  // "Six Stones" (src/data/music/lastCampTheme.js): six notes laid one on another, each on its
  // own instrument, very quiet; the same song all through the six old camps. And the wind under it.
  music: 'lastCamp',
  ambience: 'ash_waste',
  weather: 'ash_still',
  vesWell: true,

  tiles: [
    '####################################',
    '###############WWWWWWWWW############',
    '##########WWWWW.........WWWW########',
    '########WW...,..............WW######',
    '#######W,,........,......T....WWW###',
    '######W,,,.,.................,,,.W##',
    '#####W,,,,T.........,........,,,..W#',
    '####W.,,..,..................,,,...W',
    '####..........................,....:',
    'WWWW...,...........,.....,.........:',
    '::::::...................,.....,..##',
    ':::::..,...............,,,,,,,...###',
    '#####.....,,,,,.,.....,,,,,,,,O..###',
    '######...O,,,,,........,,,,,,,..####',
    '#######....,,,.......,....,,.#######',
    '##########............,...##########',
    '#############..........#############',
    '####################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 10 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    // (draft, 23 Nov) The way in from area 3, the buried woods and fields (its last room).
    { x: 0, y: 10, w: 1, h: 2, to: 'aw_wood_end', spawn: { x: 28, y: 9 } },
    { x: 35, y: 8, w: 1, h: 2, to: 'camps_scholar', spawn: { x: 1, y: 11 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) The old banter at the edge of the rise is an optional look now (Z on the long hollow).
    // Coming up out of the gully onto the rise.
    { x: 12, y: 3, w: 1, h: 13, scene: 'the_oldest_camp' },
  ],

  // Things you can press Z on. `text` names a section of interactions/last_camp.txt.
  textFile: 'interactions/last_camp.txt',
  props: [
    // (draft, 23 Nov) The boy's little pile of flat stones, off the road on the way out east: older
    // than any camp, a sweet wrapper under the lowest stone. Quiet: no glow, no scene.
    { sprite: 'lc_wrapper_pile', x: 30, y: 11, text: 'wrapper_pile' },
    // The knight's camp, the oldest: the helm sunk in the ash nearly to its rim, cold. Only a faint
    // grey light on its iron rim, the one thing on the rise that catches the eye.
    // (draft, 28 Nov 2026) Once Ferris has been at it (the_oldest_camp marks ferris_at_the_helm as it ends), the
    // same helm with one brass button down inside it (helm_button). A save that watched the old scene keeps the first.
    { sprite: 'lc_helm_buried', x: 28, y: 5, text: 'helm_pot', until: 'ferris_at_the_helm', glow: [{ dy: -14, bloom: 8, strength: 0.24, flicker: 0.05, color: '236, 228, 212' }, { dy: -4, pool: 56, strength: 0.16, flicker: 0, color: '236, 228, 212' }] },
    { sprite: 'lc_helm_buried', x: 28, y: 5, text: 'helm_button', after: 'ferris_at_the_helm', glow: [{ dy: -14, bloom: 8, strength: 0.24, flicker: 0.05, color: '236, 228, 212' }, { dy: -4, pool: 56, strength: 0.16, flicker: 0, color: '236, 228, 212' }] },
    { sprite: 'al_dune_b', x: 26, y: 5, flat: true, walkable: true },
    { sprite: 'lc_rag_stick', x: 30, y: 7, text: 'pennant', animation: 'lc_rag_stick', speed: 0.4 },
    // (draft, 27 Nov 2026) The knight's bed in the ash. The first Z on it plays banter_edge_of_the_rise
    // (optional: Bramble lies down in it to see, and the ash starts to come in). It's past the x 12 band,
    // so the_oldest_camp has always played first. After it, the usual words.
    { sprite: 'lc_long_hollow', x: 25, y: 7, flat: true, walkable: true, text: 'long_hollow', notice: true, playScene: 'banter_edge_of_the_rise', until: 'banter_edge_of_the_rise' },
    { sprite: 'lc_long_hollow', x: 25, y: 7, flat: true, walkable: true, text: 'long_hollow', after: 'banter_edge_of_the_rise' },
    { sprite: 'al_snag', x: 7, y: 12, text: 'lc_tree' },
    // The edges of the rise: what the wind left.
    { sprite: 'al_stalks', x: 23, y: 13, text: 'lc_stalks' },
    { sprite: 'al_log', x: 14, y: 14, text: 'lc_log' },
    { sprite: 'al_snag_tree_b', x: 32, y: 11, text: 'lc_tree' },
    { sprite: 'al_dune_c', x: 8, y: 7, flat: true, walkable: true },
    { sprite: 'lc_scorch_b', x: 22, y: 12, flat: true, walkable: true },
    { sprite: 'lc_scorch', x: 11, y: 5, flat: true, walkable: true },
    { sprite: 'lc_tuft', x: 9, y: 9, walkable: true },
    { sprite: 'lc_tuft_b', x: 27, y: 13, walkable: true },
    { sprite: 'lc_tuft', x: 29, y: 5, walkable: true },
  ],
  tileTexts: { '#': 'lc_rock', W: 'lc_rock', O: 'lc_boulder', T: 'lc_tree', b: 'lc_ledge', B: 'lc_ledge' },

  // None: the camps are hushed. (The scene's walks keep to rows 8-10 from x 19, then x 26-29, rows 7-8;
  // Ferris's to x 27, row 9 and the east rocks.)
  npcs: [
  ],
};
