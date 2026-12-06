// THE POT GARDEN: up the cut from the swept street (Chapter 6, area 2), a wide yard dug down
// to the old ground and left open to the sky, and in it the only green for a hundred miles.
// Mr Sallow, an old toad, has made a glasshouse out of a hundred windows taken from the buried
// houses, every frame a different one, and grown things in pots on shelves cut into the drift
// in tiers. In the middle, in half a barrel, an apple tree with leaves on it. A climb up the
// tiers to the top shelf (a purse somebody hid in a pot). The first time in: bramble_and_sallow
// (Bramble and the gardener get on at once; Sallow gives him a pot of his own, for later).
// Sallow's errand (`quest`): a seed from under the ash in the fields (`tortoise_seed`, from the
// buried tortoise in area 3, still to be built). PUZZLE-FREE but for the climb, no monsters. (draft)
// Tile key (src/overworld/hearthTiles.js, hearth):
//   #  the drift   W  a dug face   .  ash   X  the old yard's flags   b / B  shelves cut in the drift

// Mr Sallow's errand: "something still alive under there". The buried tortoise's seed, once you
// have it (area 3); then Bramble plants it in his own pot. (draft)
const SOMETHING_STILL_ALIVE = [
  { needs: ['has:tortoise_seed'], take: 'tortoise_seed', set: ['q_sallow_asked', 'q_sallow_done'], text: 'errand_done' },
  { needs: ['q_sallow_done'], text: 'errand_after', append: true },
  { needs: ['!q_sallow_asked'], set: 'q_sallow_asked', text: 'errand_ask', append: true },
  { needs: ['q_sallow_asked'], text: 'errand_waiting', append: true },
];

export const HEARTH_POT_GARDEN = {
  id: 'hearth_pot_garden',
  name: 'THE POT GARDEN',
  area: 'hearth',
  music: 'hearth',
  ambience: 'ash_waste',
  weather: 'ash_light',
  vesWell: true,

  tiles: [
    '############################',
    '###########WWWWWWWWWWW######',
    '######WWWWWWWWWWWWWWWWWW####',
    '####WWWWWWW...BBBBBBB.WWWW##',
    '###WWW.........bBBBBB...WW##',
    '##WW.................bb...##',
    '##W......................b##',
    '##........................##',
    '##..........XX..............',
    '##.........XXXX.............',
    '##..........XX............##',
    '##........................##',
    '###..........,............##',
    '####.....................###',
    '######..................####',
    '#########.....:.....########',
    '#############..#############',
    '#############..#############',
  ],

  playerStart: { x: 13, y: 16 },

  doors: [
    { x: 13, y: 17, w: 2, h: 1, to: 'hearth_swept_street', spawn: { x: 22, y: 1 } },
    // (draft, 24 Nov 2026) Chapter 6's ending: after the Cinderwyrm, Sallow digs through the east bank onto the old
    // common (home_first_green, the chapter's last scene). Till then the gap is heaped shut (the drifts below).
    { x: 27, y: 8, w: 1, h: 2, to: 'home_first_green', spawn: { x: 1, y: 8 }, after: 'dragon_beaten' },
  ],

  // Bramble meets the gardener, just in from the cut (Sallow's stroll, row 12, is above the walk).
  cutscenes: [
    // (27 Nov 2026) The two talks here are optional looks now: banter_forty_windows at the window-house (4,7)
    // and banter_for_later at Bramble's own pot (16,14), both after Sallow's talk.
    // (27 Nov 2026) Row 15, the top of the cut: right across it, so there's no going round.
    { x: 9, y: 15, w: 11, h: 1, scene: 'bramble_and_sallow' },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    // The window-house, a hundred windows out of a hundred houses.
    // (draft, 27 Nov 2026) Optional, after bramble_and_sallow: Z on it plays banter_forty_windows (forty Brambles
    // pulling faces; then forty Veses). It comes first, so it takes the press while it's there.
    { sprite: 'hd_window_house', x: 4, y: 7, text: 'garden_window_house', notice: true, playScene: 'banter_forty_windows', after: 'bramble_and_sallow', until: 'banter_forty_windows' },
    { sprite: 'hd_window_house', x: 4, y: 7, text: 'garden_window_house' },
    // The tub tree.
    { sprite: 'hd_tub_tree', x: 12, y: 9, text: 'garden_tree', animation: 'hd_tub_tree', speed: 0.7 },
    // Pots on the shelves cut up the drift, and along the yard's edges.
    { sprite: 'hd_pots_a', x: 14, y: 3, text: 'garden_pots_high' },
    { sprite: 'hd_pots_b', x: 16, y: 3, text: 'garden_pots_high' },
    { sprite: 'hd_pots_c', x: 18, y: 3, text: 'garden_pots_high' },
    { sprite: 'hd_pots_b', x: 21, y: 9, text: 'garden_pots' },
    { sprite: 'hd_pots_a', x: 3, y: 12, text: 'garden_pots_b' },
    { sprite: 'hd_pots_c', x: 20, y: 13, text: 'garden_pots_c' },
    { sprite: 'hd_pots_a', x: 23, y: 6, text: 'garden_pots' },
    { sprite: 'hd_pots_b', x: 9, y: 5, text: 'garden_pots_b' },
    { sprite: 'hd_pot_seedling', x: 15, y: 9, text: 'garden_seedling' },
    { sprite: 'al_bucket', x: 10, y: 9, text: 'garden_can' },
    // Hidden in the last pot on the top shelf: somebody's savings.
    { sprite: 'gold_pouch', x: 20, y: 3, text: 'garden_pouch', gold: 75, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'al_trough', x: 6, y: 13, text: 'garden_trough' },
    // Mr Sallow, going round with his can.
    { sprite: 'hd_sallow', x: 9, y: 12, npc: 'hearth_gardener', animation: 'hd_sallow', speed: 0.45, quest: SOMETHING_STILL_ALIVE, stroll: { path: [[8, 12], [17, 12]], speed: 8, pause: [3, 6], greet: true, keepAnim: true } },
    // Bramble's own pot, from the scene on: empty, for later.
    // (draft, 27 Nov 2026) Optional: Z on it plays banter_for_later (Bramble waters his empty pot, to keep it
    // going). It comes first, so it takes the press while it's there; then the plain pot below.
    { sprite: 'hd_pot_empty', x: 16, y: 14, text: 'garden_bramble_pot', notice: true, playScene: 'banter_for_later', after: 'bramble_and_sallow', until: 'banter_for_later' },
    { sprite: 'hd_pot_empty', x: 16, y: 14, text: 'garden_bramble_pot', after: 'bramble_and_sallow' },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_cat_loaf', x: 22, y: 10, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a lantern on its post by the glasshouse, a tin bath of kale along the north side, a bird table with
    // sparrows, a bench of pots by the way out.
    { sprite: 'cl6_lantern_post', x: 4, y: 5, animation: 'cl6_lantern_post', speed: 0.22, glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }], decor: true },
    { sprite: 'cl6_tin_bath', x: 10, y: 4, decor: true },
    { sprite: 'cl6_bird_table', x: 24, y: 12, animation: 'cl6_bird_table', speed: 0.35, decor: true },
    { sprite: 'cl6_bench_pots', x: 22, y: 14, decor: true },
    // (end of the bolder life pass)
    // (draft, 24 Nov 2026) Chapter 6's ending: the gap in the east bank, heaped shut with ash till the morning after
    // the Cinderwyrm; then Sallow's new cut through to the common (home_first_green), his spade left in it.
    { sprite: 'ar_drift_mid', x: 26, y: 8, text: 'hearth_drift', until: 'dragon_beaten' },
    { sprite: 'ar_drift_mid', x: 26, y: 9, text: 'hearth_drift', until: 'dragon_beaten' },
    { sprite: 'cl6_shovel', x: 25, y: 10, decor: true, after: 'dragon_beaten' },
  ],
  tileTexts: { '#': 'hearth_drift', W: 'hearth_face', B: 'garden_shelf', b: 'garden_shelf' },

  // None: a town.
  npcs: [],
};
