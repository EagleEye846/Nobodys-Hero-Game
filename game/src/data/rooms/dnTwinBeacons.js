// THE TWIN BEACONS: two hills with a valley of dunes between them, a beacon tower on each. The west one
// stands on the west hill; the east one on a high shelf of turf, twice as high as anyone can jump, with the
// old drove road going on north past it through the downs' fire gate (its bar weighted on chains that run up
// to both cages: the heat of both fires lifts it). FINALE OF THE DOWNS: one ember (the gorse root by the
// way in), both beacons; gorse roots still smouldering in the valley to warm it on the way (the beacon line);
// the two heaps blown into a step at the shelf's foot (dune steps; with the wind they go a long way). And
// halfway, when the west beacon catches, THE WIND TURNS (`the_wind_turns`): it comes from the east after
// that, so everything east is into it. Gustling and pugil hare in the valley.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_TWIN_BEACONS = {
  id: 'dn_twin_beacons',
  name: 'THE TWIN BEACONS',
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
  // From the west, until the west beacon catches; then from the east (downs.js).
  wind: { dir: 'right', turns: { lever: 'twin_west', dir: 'left' } },
  embers: { reach: 16 },
  litScene: { lever: 'twin_west', scene: 'the_wind_turns' },

  tiles: [
    '###################################BB###',
    '###########WWWWWWWWWWWWWWWWWWWWWWWWBBWW#',
    '####WWWWWWW,,,,,,,,,,,,,,,,,,,,,BBBBBBB#',
    '####...........,,,,,,,,,,,,,,,,,BBBBBBB#',
    '####...........,,,,,,,,,,,,,,,,,BBBBBBB#',
    '##WW...........,,,,,,,,,,,,,,,,,BBBBBBB#',
    '##,,...........,,,,,,,,,,,,,,,,,BBBBBBB#',
    '#W,,...........,,,,,,,,,,,,,,,,,BBBBBBB#',
    '#,,,,,,..,,,,,,,,,,,,,,,,,,,,,,,BBBBBBB#',
    '#,,,,,,..,,,,,,,,,,,,,,,,,,,,,,,BBBBBBB#',
    '#,,,,,,..,,,,,,,,,,,,,,,,,,,,,,,,#######',
    '#,,,,,,..,,,,,,,,,,,,,,,,,,,,,,,,#######',
    '#,.......,,,,,,,,,,,,,,,,,,,,,,,,#######',
    'W,.....,,.,,,O,,,,,,,,,,,,,,,,O,,#######',
    '.............,,,,,,,,,.O.....,,,########',
    '..............,,,,,,,.........,#########',
    '##.............,,,,,...........#########',
    '##............,,,,,,,........###########',
    '##...........,,,,,,,,,......############',
    '########,.,,,,,,,,,,,,,,,###############',
    '###########,,,,,,,,,,,##################',
    '########################################',
  ],

  playerStart: { x: 1, y: 14 },

  doors: [
    { x: 0, y: 14, w: 1, h: 2, to: 'dn_sheepfold', spawn: { x: 30, y: 9 } },
    // On along the drove road, through the fire gate.
    { x: 35, y: 0, w: 2, h: 1, to: 'dn_horse_hill', spawn: { x: 4, y: 22 } },
  ],

  // (27 Nov 2026) No walk-on scene any more: the fingerpost by the way in is an optional look (below).
  cutscenes: [
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // (draft, 27 Nov 2026) An old fingerpost by the way in. The first Z plays twin_beacons_first (optional; the
    // "!" copy), after that the plain words.
    { sprite: 'dn_fingerpost', x: 5, y: 13, text: 'fingerpost', notice: true, playScene: 'twin_beacons_first', until: 'twin_beacons_first' },
    { sprite: 'dn_fingerpost', x: 5, y: 13, text: 'fingerpost', after: 'twin_beacons_first' },
    // The gorse root by the way in, and two more down in the valley, still smouldering.
    { sprite: 'dn_smoulder', x: 4, y: 17, text: 'smoulder_root', emberSource: true, animation: 'dn_smoulder', speed: 0.35 },
    { sprite: 'dn_smoulder', x: 19, y: 11, text: 'smoulder_root', emberSource: true, animation: 'dn_smoulder', speed: 0.3 },
    { sprite: 'dn_smoulder', x: 28, y: 9, text: 'smoulder_root', emberSource: true, animation: 'dn_smoulder', speed: 0.32 },
    // The twins.
    { sprite: 'dn_beacon', x: 9, y: 4, brazier: 'twin_west', text: 'twin_beacon' },
    { sprite: 'dn_beacon', x: 34, y: 5, brazier: 'twin_east', text: 'twin_beacon' },
    // The fire gate on the drove road, up on the shelf.
    { sprite: 'dn_fire_gate', x: 35, y: 2, opensWith: ['twin_west', 'twin_east'], openLook: 'dn_fire_gate_open', text: 'fire_gate', openText: 'fire_gate_open' },
    // The two heaps in the valley, on row 7, in a line with the shelf's foot (31, 7).
    { sprite: 'ar_drift', x: 20, y: 7, heap: 1, text: 'dune_heap' },
    { sprite: 'ar_drift', x: 24, y: 7, heap: 1, text: 'dune_heap' },
    { sprite: 'ar_windpost', x: 16, y: 4, ashReset: true, text: 'windpost' },
    { sprite: 'dn_harebells', x: 11, y: 6, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'gold_pouch', x: 37, y: 8, text: 'twin_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 9 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag_tree_b', x: 6, y: 3, decor: true },
    { sprite: 'cl6_lean_snag', x: 1, y: 8, decor: true },
    { sprite: 'cl6_tuft', x: 26, y: 3, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 1, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 1, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 32, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 31, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'aw_flowers_blue', x: 15, y: 19, walkable: true, flat: true, decor: true },
    { sprite: 'aw_flowers_white', x: 16, y: 19, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // In the valley's south (x 9-14 and x 22-28, rows 16-17), away from the heaps' row and the scene's line.
  npcs: [
    { enemy: 'gustling', x: 11, y: 16, patrol: [8, 13], behaviour: 'patrol' },
    { enemy: 'pugil_hare', x: 25, y: 17, patrol: [22, 28], behaviour: 'patrol' },
  ],
};
