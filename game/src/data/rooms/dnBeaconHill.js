// BEACON HILL: a round hilltop, and on the top of it the beacon tower with its fire-cage, cold for a
// hundred years. The wind blows from the west, always. THE BEACON LINE TEACH (downs.js, embers.js): Bramble
// takes an ember from the gorse root smouldering by the west path. Walked WITH the wind (east) the coal
// keeps; walked INTO it (west) it dies in a few steps; across it, as usual. The road round the foot of the
// hill and up the east ramp looks easy, and the last leg of it is straight into the wind: the coal goes out
// on the top. The steep west path goes straight up first, then east along the top with the wind at your
// back, and the coal gets there. Light the beacon, and far off to the east a tower answers (the Watch);
// then Ferris (`ferris_on_beacon_hill`, his one short extra appearance). A gustling on the low road.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_BEACON_HILL = {
  id: 'dn_beacon_hill',
  name: 'BEACON HILL',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_flats',
  weather: { kind: 'ash_thin', flakes: 0.3, haze: 0.18, gusts: 1.4, embers: 0.1, fall: 0.8 },
  battleArea: 'ashroad_flats',
  vesWell: true,
  // The wind from the west (downs.js): with it the coal cools at 0.45 of the usual rate, into it at 2.4.
  wind: { dir: 'right' },
  // The coal lasts 18 tiles of ordinary walking (embers.js).
  embers: { reach: 18 },
  // The beacon catches: Ferris (downs.js).
  litScene: { lever: 'beacon_hill', scene: 'ferris_on_beacon_hill' },

  tiles: [
    '####################################',
    '#####WWWWWWWWWWWWWWWWWWWWW##########',
    '###WW.....................WWWWWWWWWW',
    '###.................................',
    '###.................................',
    '###......,,,,,,,,,,,,.............##',
    '###....###################......####',
    '###....###################.....#####',
    '###....###################.....#####',
    '###....###################.....#####',
    '###....###################.....#####',
    '###....###################.....#####',
    '###....###################.....#####',
    '###....###################.....#####',
    '###....###################.....#####',
    '###....WWWWWWWWWWWWWWWWWWW.....#####',
    '###...........................######',
    '###.......,,,,,,,,,,,,,.......######',
    '###.......,,,,,,,,,,,O,.......######',
    '###.......,,,,,,,,,,,,,.......######',
    '###...........................######',
    '####::##############################',
  ],

  playerStart: { x: 4, y: 20 },

  doors: [
    { x: 4, y: 21, w: 2, h: 1, to: 'dn_hill_fort', spawn: { x: 17, y: 1 } },
    { x: 35, y: 3, w: 1, h: 2, to: 'dn_whiteout', spawn: { x: 1, y: 10 } },
  ],
  // (draft, 29 Nov 2026) The Whiteout's fog spilling out of the way on east (fogLeak.js).
  fogLeak: [{ x: 35, y: 3, h: 2, dir: 'left', reach: 7 }],

  // (27 Nov 2026) No walk-on scene at the foot any more: the fingerpost there is an optional look (below).
  cutscenes: [
    // (draft, 5 Dec 2026) Ferris on Beacon Hill plays for sure: the way east off the top is full of the white until
    // the beacon's lit (the_white_past_the_hill, then the_white_again: you come back out). A band across the whole
    // of the way off (x 33, rows 3-5). Not once the beacon's lit, nor on a save already through the Whiteout.
    { x: 33, y: 3, w: 1, h: 3, scene: 'the_white_past_the_hill', until: ['ferris_on_beacon_hill', 'into_the_whiteout', 'the_watch'] },
    { x: 33, y: 3, w: 1, h: 3, scene: 'the_white_again', after: 'the_white_past_the_hill', until: ['ferris_on_beacon_hill', 'into_the_whiteout', 'the_watch'] },
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: 'lc_boy_pile', x: 16, y: 3, text: 'boy_pile' },
    // The gorse root, smouldering under the turf by the west path.
    { sprite: 'dn_smoulder', x: 4, y: 13, text: 'smoulder_root', emberSource: true, animation: 'dn_smoulder', speed: 0.35 },
    // (draft, 27 Nov 2026) An old fingerpost at the foot of the west path. The first Z plays beacon_hill_first
    // (optional; the "!" copy), after that the plain words.
    { sprite: 'dn_fingerpost', x: 6, y: 18, text: 'fingerpost', notice: true, playScene: 'beacon_hill_first', until: 'beacon_hill_first' },
    { sprite: 'dn_fingerpost', x: 6, y: 18, text: 'fingerpost', after: 'beacon_hill_first' },
    // The beacon on the top.
    { sprite: 'dn_beacon', x: 17, y: 3, brazier: 'beacon_hill', text: 'beacon' },
    // Far off to the east, on the highest down: the Watch's tower. Its fire answers once the beacon is lit.
    { sprite: 'dn_far_beacon', x: 32, y: 1, decor: true, until: 'ferris_on_beacon_hill' },
    { sprite: 'dn_far_beacon_lit', x: 32, y: 1, decor: true, animation: 'dn_far_beacon_lit', speed: 0.3, after: 'ferris_on_beacon_hill' },
    { sprite: 'dn_harebells', x: 24, y: 4, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'dn_skull', x: 15, y: 20, walkable: true, flat: true, text: 'sheep_skull' },
    { sprite: 'gold_pouch', x: 29, y: 19, text: 'beacon_pouch', gold: 100, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 9 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag_tree_b', x: 11, y: 2, decor: true },
    { sprite: 'al_stalks', x: 25, y: 2, decor: true },
    { sprite: 'aw_flowers_blue', x: 13, y: 3, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 14, y: 3, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 26, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 27, y: 8, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 24, y: 2, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 23, y: 2, walkable: true, decor: true },
    { sprite: 'dn_boots', x: 9, y: 2, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // A gustling on the low road (x 9-22, row 18): Ferris's scene keeps to the top (rows 2-5, x 18-35).
  npcs: [
    { enemy: 'gustling', x: 14, y: 18, patrol: [9, 22], behaviour: 'patrol' },
  ],
};
