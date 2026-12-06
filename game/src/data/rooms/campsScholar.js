// THE SCHOLAR'S SHELF: the second camp. A long raised shelf of rock under the cliff (B), two
// steps up to it (b), and the lower ash below where the way runs on east. The scholar camped up
// on the shelf and kept everything in rows: a slab laid across two stones for a desk, with his
// notebook under a stone; his finds laid out in a row, each with a label; a path of flat stones
// across the shelf to the desk, so he wouldn't tread ash on his pages. One of the stones has a
// cross on it, and under it the tea he left "for whoever comes next" (his notebook says so).
// The one find-it of the area: read the book, find the stone. No monsters. (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble
//   O  boulder   T  burnt tree   b / B  rock step and shelf (12 / 24 high)   *  a hot crack (solid)

export const CAMPS_SCHOLAR = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'camps_scholar',
  // The room's name, for the Room Editor.
  name: "THE SCHOLAR'S SHELF",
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
    '######################################',
    '##########WWWWWWWWWWWWWWWWWWWW########',
    '########WWBBBBBBBBBBBBBBBBBBBBWW######',
    '######WWBBBBBBBBBBBBBBBBBBBBBBBBWW####',
    '#####WBBBBBBBBBBBBBBBBBBBBBBBBBBBBW###',
    '####WBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBW##',
    '###W...BBBBBBBBBBBBBBBBBBBBBBBBBB...##',
    '##W.....b..........,.......b.,.....,##',
    '#W..,.......,,,.............,,,,,...##',
    '#........,.,,,,,.....,......,,,,,,..W#',
    'W...........,,,,..........,.,,,,,....W',
    '....,,........................,,....:.',
    '...,,,,,...........,.................:',
    '#.,,,,,,O.......................,....:',
    '##.,,,,,.....,....,,,,,,......O.....##',
    '###...,.,........,,,,,,,......,....###',
    '#####............,,,,,,,.....,...#####',
    '########.......#####.........#########',
    '######################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 11 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 11, w: 1, h: 2, to: 'camps_cairn', spawn: { x: 34, y: 8 } },
    { x: 37, y: 11, w: 1, h: 3, to: 'camps_two_trees', spawn: { x: 1, y: 7 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  // (27 Nov 2026) No scenes on the floor: the banter on the shelf is an optional look now (the last flat stone, 26,5).
  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/last_camp.txt.
  textFile: 'interactions/last_camp.txt',
  props: [
    // The scholar's camp, up on the shelf.
    { sprite: 'lc_writing_slab', x: 15, y: 3, text: 'slab' },
    { sprite: 'ar_old_fire', x: 12, y: 3, flat: true, walkable: true, text: 'scholar_fire', glow: [{ dy: -5, pool: 52, strength: 0.32, flicker: 0.45, color: '255, 120, 44' }, { dy: -6, bloom: 5, strength: 0.55, flicker: 0.6, color: '255, 96, 32' }] },
    { sprite: 'lc_survey_line', x: 26, y: 2, text: 'survey_line' },
    // (draft, 29 Nov 2026) A save and a green updraft below the shelf, for Highflyer's trail (the sock bow).
    { sprite: 'savepoint', x: 16, y: 8, save: true },
    { sprite: 'travel_draft', x: 16, y: 9, travel: 'scholars_shelf', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    { sprite: 'lc_finds_row', x: 11, y: 5, flat: true, walkable: true, text: 'finds' },
    // The path of flat stones from the east step to the desk; the cross is the third.
    // (draft, 27 Nov 2026) The last of the scholar's stepping stones. The first Z on it plays banter_flat_stones
    // (optional: Bramble goes along the stones without touching the ash, and Ves ends up doing it too).
    { sprite: 'lc_flat_stone', x: 26, y: 5, flat: true, walkable: true, text: 'flat_stone', notice: true, playScene: 'banter_flat_stones', until: 'banter_flat_stones' },
    { sprite: 'lc_flat_stone', x: 26, y: 5, flat: true, walkable: true, text: 'flat_stone', after: 'banter_flat_stones' },
    { sprite: 'lc_flat_stone', x: 24, y: 4, flat: true, walkable: true, text: 'flat_stone' },
    // (draft, 28 Nov 2026) Ferris gets to the tea first (the_oldest_camp marks ferris_at_the_helm as it ends): from
    // then on the hollow under the cross is empty, with his words scratched by it (cross_stone_robbed). He leaves the
    // tin, unopened, at the goat's lookout (camps_goat_crag, 20,6), so the tea is only late, never lost. A save that
    // watched the old scene, or had the tea already, keeps the stone as it was (the same key, so a taken tin stays taken).
    { sprite: 'lc_cross_stone', x: 22, y: 4, flat: true, walkable: true, text: 'cross_stone', gives: 'scholars_tea', until: 'ferris_at_the_helm', taken: { sprite: 'lc_cross_stone', text: 'cross_stone_empty' } },
    { sprite: 'lc_cross_stone', x: 22, y: 4, flat: true, walkable: true, text: 'cross_stone_robbed', after: 'ferris_at_the_helm' },
    { sprite: 'lc_flat_stone', x: 20, y: 4, flat: true, walkable: true, text: 'flat_stone' },
    { sprite: 'lc_flat_stone', x: 18, y: 4, flat: true, walkable: true, text: 'flat_stone' },
    // (draft, 23 Nov 2026) An old pack strap left on the shelf with a child's sock tied to it in a bow: the second
    // of Highflyer's lost bows (kite_bow_sock). It's tied on with a knot you don't know: two turns, and the end
    // tucked back under itself. The kite's own string is tied to its sticks with the same knot (its Inspect).
    // Nobody says more than that.
    // (draft, 28 Nov 2026) And one of the four clues on the kite's trail (kite_clue_knot, kiteTrail.js); Bramble and Ves
    // have their say as you take it (`react`).
    // (draft, 29 Nov 2026, Patrick) The kite's clues only turn up once Midge has told you about her kite (midges_kite).
    { sprite: 'gh_strap', x: 14, y: 4, flat: true, walkable: true, text: 'scholar_strap_plain', until: 'midges_kite' },
    { sprite: 'gh_strap_bow', x: 14, y: 4, flat: true, walkable: true, text: 'scholar_strap', gives: 'kite_bow_sock', notice: true, react: true, sees: 'kite_clue_knot', after: 'midges_kite', taken: { sprite: 'gh_strap', text: 'scholar_strap_bare' } },
    // At the far west end of the shelf.
    { sprite: 'gold_pouch', x: 6, y: 5, text: 'shelf_purse', gold: 135, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The lower ash.
    { sprite: 'al_snag_tree', x: 4, y: 15, text: 'lc_tree' },
    { sprite: 'al_log', x: 21, y: 15, text: 'lc_log' },
    { sprite: 'al_stalks', x: 26, y: 9, text: 'lc_stalks' },
    { sprite: 'al_dune_b', x: 12, y: 16, flat: true, walkable: true },
    { sprite: 'lc_scorch_b', x: 17, y: 11, flat: true, walkable: true },
    { sprite: 'lc_tuft', x: 7, y: 10, walkable: true },
    { sprite: 'lc_tuft_b', x: 31, y: 15, walkable: true },
  ],
  tileTexts: { '#': 'lc_rock', W: 'lc_rock', O: 'lc_boulder', T: 'lc_tree', b: 'lc_ledge', B: 'lc_ledge' },

  // None.
  npcs: [
  ],
};
