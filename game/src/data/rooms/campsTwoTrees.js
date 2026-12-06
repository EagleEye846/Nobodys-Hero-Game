// THE TWO TREES: the third camp. A round hollow, the most sheltered place on the way, and in the
// middle of it two black trees grown so close their trunks have wound round each other. Between
// their roots, the camp of the sister who went on alone: two cups, one turned down; one bedroll
// laid out and slept in, the other rolled tight and never untied; a small fire between them.
// In high on the west, out low on the east. PUZZLE-FREE, no monsters: a calm spot. (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble
//   O  boulder   T  burnt tree   b / B  rock step and shelf (12 / 24 high)   *  a hot crack (solid)

export const CAMPS_TWO_TREES = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'camps_two_trees',
  // The room's name, for the Room Editor.
  name: "THE TWO TREES",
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
    '################################',
    '###########WWWWWWWWWW###########',
    '########WWW..........WWW########',
    '######WW.......,........WW######',
    '#####W.....,..........,...WWWWW#',
    'WWWWW....................,,,...#',
    '::::...,,................,,,...#',
    ':::...,,,,,.,............,,,...#',
    '###W.,,,,,,....................#',
    '###..,,,,,,............,.......#',
    '##W......,....................W#',
    '##.....................,.......W',
    '##.....,.............,,,,,,.....',
    '###.................,,,,,,,,,...',
    '###............,......,,,,,,....',
    '####......,,,,,..........,.#####',
    '#####....,,,,,,......,....######',
    '#######...,,,,,.......##########',
    '##########.........#############',
    '################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 7 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 6, w: 1, h: 2, to: 'camps_scholar', spawn: { x: 36, y: 12 } },
    { x: 31, y: 12, w: 1, h: 3, to: 'camps_goat_crag', spawn: { x: 1, y: 27 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  // (27 Nov 2026) No scenes on the floor: the banter here is an optional look now (the sisters' fire, 16,11).
  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/last_camp.txt.
  textFile: 'interactions/last_camp.txt',
  props: [
    { sprite: 'lc_twin_trees', x: 15, y: 8, text: 'twin_trees' },
    // The sister's camp, between the roots.
    { sprite: 'lc_bedroll_laid', x: 13, y: 11, flat: true, walkable: true, text: 'bedroll_laid' },
    // (draft, 27 Nov 2026) The first Z on the sisters' fire plays banter_go_on (optional: the two sit down at it,
    // Bramble asks his question, and Ves answers it, and then pokes him over with her umbrella). After, the usual words.
    { sprite: 'ar_old_fire', x: 16, y: 11, flat: true, walkable: true, text: 'sis_fire', notice: true, playScene: 'banter_go_on', until: 'banter_go_on', glow: [{ dy: -5, pool: 52, strength: 0.32, flicker: 0.45, color: '255, 120, 44' }, { dy: -6, bloom: 5, strength: 0.55, flicker: 0.6, color: '255, 96, 32' }] },
    { sprite: 'ar_old_fire', x: 16, y: 11, flat: true, walkable: true, text: 'sis_fire', after: 'banter_go_on', glow: [{ dy: -5, pool: 52, strength: 0.32, flicker: 0.45, color: '255, 120, 44' }, { dy: -6, bloom: 5, strength: 0.55, flicker: 0.6, color: '255, 96, 32' }] },
    { sprite: 'lc_bedroll_tied', x: 19, y: 11, text: 'bedroll_tied' },
    { sprite: 'lc_two_cups', x: 17, y: 9, text: 'cups' },
    // Ash drifted round the rim of the hollow.
    { sprite: 'al_dune_a', x: 6, y: 15, flat: true, walkable: true },
    { sprite: 'al_dune_b', x: 25, y: 4, flat: true, walkable: true },
    { sprite: 'al_dune_c', x: 6, y: 10, flat: true, walkable: true },
    { sprite: 'al_stalks', x: 26, y: 9, text: 'lc_stalks' },
    { sprite: 'lc_rag_stick_blue', x: 20, y: 8, text: 'sis_rag', animation: 'lc_rag_stick_blue', speed: 0.45 },
    { sprite: 'lc_scorch_b', x: 22, y: 14, flat: true, walkable: true },
    { sprite: 'lc_tuft', x: 9, y: 12, walkable: true },
    { sprite: 'lc_tuft_b', x: 24, y: 7, walkable: true },
  ],
  tileTexts: { '#': 'lc_rock', W: 'lc_rock', O: 'lc_boulder', T: 'lc_tree', b: 'lc_ledge', B: 'lc_ledge' },

  // None.
  npcs: [
  ],
};
