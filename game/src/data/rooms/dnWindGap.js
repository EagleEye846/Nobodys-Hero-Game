// THE WIND GAP: a notch between two downs, and the wind tearing through it from the west, always. A lone
// thorn tree on the bank, grown flat. The way on is up onto the high shelf of turf in the north-west and out
// over the top; the shelf's face is twice as high as anyone can jump. DUNE STEPS WITH THE WIND (downs.js):
// gusted WITH the wind (east), a heap flies twice as far; AGAINST it (west), it barely goes three tiles;
// ACROSS it (north or south), six. (draft, 24 November 2026; made harder 29 November 2026)
// THE PUZZLE NOW: a heap of two has to end up at the shelf's foot, and the ash STORMS come through the gap
// (`ashStorm`, every 26 s, 8 s of it): when one clears, every heap blown is laid back where it started. So
// it's three gusts, worked out and done between storms:
//   1. The far heap (12,3) lies up by the north bank: blow it south across the wind (from 12,2); the old
//      sarsen (12,10) stops it on row 9, beside the near heap (11,9).
//   2. Blow it west, against the wind (from 13,9): it scoops the near heap up and the pair lands at (9,9).
//   3. Blow the pair west again (from 10,9): against the shelf's face at (8,9). Up onto it, up onto the shelf.
// (The near heap can go first, on its own, to the foot; then the far one after it: four gusts, same end.)
// Blow one east by mistake and it's away down the gap (the wind post lays them back, or the next storm does).
// A pugil hare in the gap, a gustling in the south drift.
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_WIND_GAP = {
  id: 'dn_wind_gap',
  name: 'THE WIND GAP',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_flats',
  weather: { kind: 'ash_thin', flakes: 0.3, haze: 0.18, gusts: 1.4, embers: 0.1, fall: 0.8 },
  battleArea: 'ashroad_flats',
  vesWell: true,
  duneSteps: true,
  // The wind through the gap, from the west (downs.js): a gust with it carries 12 tiles, against it 3.
  wind: { dir: 'right', with: 12, against: 3 },
  // (29 Nov 2026) The ash storms through the gap: when one clears, every blown heap is laid back (ashRoad.js).
  ashStorm: { every: 26, lasts: 8 },

  tiles: [
    '#WWBBWWW############################',
    '#BBBBBBBWWWWWWWWWWWWWWWWWWWW########',
    '#BBBBBBB....................WWW#####',
    '#BBBBBBB...,,,,,......,,,......WW###',
    '#BBBBBBB..,,,,,,,,..,,,,,,,......W##',
    '#BBBBBBB..,,,,,,,,,,,,,,,,,,......W#',
    '#BBBBBBB,,,,,,,,,,,,,,,,,,,,,,,....#',
    '#BBBBBBB..,,,,,,,,,,,,,,,,,,,......#',
    '#BBBBBBB...,,,,,,,,,,,,,,,,,......##',
    '#BBBBBBB......,,,,,,,,,,,,,.....####',
    '##..........O....,,,,,,,.......WW###',
    '##W..............................W##',
    'WW.......,,,,,,.......,,,,,,......W#',
    '....,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '..,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '##.....,,,,,,,,,...........,,,,...##',
    '####..........................O..###',
    '#######...................##########',
    '####################################',
    '####################################',
  ],

  playerStart: { x: 1, y: 13 },

  doors: [
    { x: 0, y: 13, w: 1, h: 2, to: 'dn_shepherds_hut', spawn: { x: 30, y: 12 } },
    // Out over the top of the shelf.
    { x: 3, y: 0, w: 2, h: 1, to: 'dn_hill_fort', spawn: { x: 17, y: 22 } },
  ],

  // (27 Nov 2026) No walk-on scene any more: the thorn tree is an optional look (below).
  cutscenes: [
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // (29 Nov 2026) The near heap by the old sarsen, the far one up by the north bank (face at x 7, its foot at x 8).
    { sprite: 'ar_drift', x: 11, y: 9, heap: 1, text: 'dune_heap' },
    { sprite: 'ar_drift', x: 12, y: 3, heap: 1, text: 'dune_heap' },
    { sprite: 'ar_windpost', x: 10, y: 11, ashReset: true, text: 'windpost' },
    // The thorn tree, grown flat by the wind, pointing the way it blows.
    // (27 Nov 2026) The first Z plays the_wind_gap (optional; the "!" copy), after that the plain words.
    { sprite: 'dn_thorn', x: 22, y: 10, text: 'thorn_tree', after: 'the_wind_gap' },
    { sprite: 'dn_thorn', x: 22, y: 10, text: 'thorn_tree', notice: true, playScene: 'the_wind_gap', until: 'the_wind_gap' },
    // (draft, 28 Nov 2026) The kite's trail (src/data/scenes/kiteTrail.js): a torn length of Highflyer's tail on a thorn
    // stub at the east end of the gap, streaming out on the wind. One of its four clues (kite_clue_tail).
    // (draft, 29 Nov 2026) A save and a green updraft below the kite's tail, for Highflyer's trail.
    { sprite: 'savepoint', x: 30, y: 6, save: true },
    { sprite: 'travel_draft', x: 30, y: 7, travel: 'wind_gap', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    { sprite: 'gh_tail_snag', x: 31, y: 4, animation: 'gh_tail_snag', speed: 0.22, text: 'kite_tail', sees: 'kite_clue_tail', notice: true, after: 'midges_kite' }, // (draft, 29 Nov 2026) only once Midge has asked
    { sprite: 'dn_harebells', x: 4, y: 3, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    // Up on the shelf, out of the wind behind its lip: a purse.
    { sprite: 'gold_pouch', x: 2, y: 4, text: 'shelf_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag', x: 18, y: 2, decor: true },
    { sprite: 'al_trough', x: 28, y: 3, decor: true },
    { sprite: 'cl6_tuft_b', x: 33, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 25, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_crow', x: 17, y: 4, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'dn_skull', x: 18, y: 9, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // A pugil hare and a gustling, close enough to come together (x 24-30), well east of the heaps and the
  // scene's line at x 6.
  npcs: [
    { enemy: 'pugil_hare', x: 26, y: 12, patrol: [23, 30], behaviour: 'patrol' },
    { enemy: 'gustling', x: 27, y: 15, patrol: [24, 31], behaviour: 'patrol' },
  ],
};
