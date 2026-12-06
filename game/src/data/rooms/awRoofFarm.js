// THE ROOF FARM: the farmhouse, buried to the eaves, its slate roof standing out of the ash like an
// upturned boat and its chimney still warm. In the yard in front of it, across the field gate (24,13),
// a mound with a garden growing on it: beans on poles, cress, a little bent apple tree, the only green
// for miles. It's the Barrow Tortoise, asleep (src/data/enemies/barrow_tortoise.js). And somebody is
// stuck up the chimney. the_roof_farm (x 10): Ferris's second appearance; his "help" wakes it; the fight.
// tortoise_spared / tortoise_beaten (both mark tortoise_passed): it lies down again by the field, off the
// gate. Its water dish by the back step (bt_dish): parsnip_dish (marks read_parsnip_dish). A save point by the way in.
// No monsters (the midboss).
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_ROOF_FARM = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_roof_farm',
  // The room's name, for the Room Editor.
  name: "THE ROOF FARM",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad',
  vesWell: true,

  tiles: [
    '####################################',
    '####################################',
    '########################f#W###W#####',
    '########################fW.WWW.WW###',
    '########################f.......O###',
    '#########W##W##########Wf...,...WW##',
    '#WWWW##WW.WW.WW##WWWWWW.f.....,..O##',
    '#W...#WO.......WW.......f..,......W#',
    '#W..,W...######R........f......,..O#',
    '#.....,..######....,....f...,....,W#',
    '#WOW.....,......,.......f.......,OO#',
    '#..,..........,.......,.f..,.......#',
    '........,..........,....f......,....',
    '......,........,....,..........,....',
    '#W..,......,.......,....f..,........',
    '#.......,......,.......,f......,...#',
    '#W..,.......,......,....f...,......#',
    '####.....,.......,......f.......,.W#',
    '##W#..,##W....,W......,.f....,...W##',
    '###WW####O..,..R#R#O,...f....##WW###',
    '#####WWWWWWWWWWWWWWWWWWWWWWWWWWW####',
    '####################################',
  ],

  playerStart: { x: 1, y: 12 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: "aw_threshing_floor", spawn: { x: 32, y: 8 } },
    { x: 35, y: 12, w: 1, h: 2, to: "aw_black_hedges", spawn: { x: 1, y: 12 } },
  ],

  cutscenes: [
    { x: 10, y: 3, w: 1, h: 17, scene: "the_roof_farm" },
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: "lc_wrapper_pile", x: 29, y: 8, text: "boy_pile" },
    { sprite: "aw_farm_roof", x: 9, y: 10, text: "farm_roof", cast: "farm_roof" },
    // (draft, 27 Nov 2026) Ferris, clinging to the chimney before the_roof_farm plays, so he's there to be seen
    // from the gate rather than popping up when it starts (the scene's actor plays him: cast 'tatter').
    { sprite: "hd_tatter", x: 13.9, y: 7.6, cast: "tatter", animation: "hd_tatter", speed: 0.3, decor: true, walkable: true, until: "the_roof_farm" },
    // Asleep across the field gate until it's passed; then it lies down again by the field, off the gate.
    { sprite: "bt_mound", x: 22, y: 13, text: "tortoise_mound", cast: "tortoise", until: "tortoise_passed" },
    { sprite: "bt_mound", x: 27, y: 17, text: "tortoise_resting", after: "tortoise_passed" },
    { sprite: "bt_dish", x: 17, y: 10, playScene: "parsnip_dish", until: "parsnip_dish" },
    { sprite: "bt_dish", x: 17, y: 10, text: "parsnip_dish_again", after: "parsnip_dish" },
    { sprite: "savepoint", x: 3, y: 15, save: true },
    { sprite: "al_pump", x: 19, y: 8, text: "farm_pump" },
    { sprite: "al_well", x: 5, y: 17, text: "farm_well" },
    { sprite: "ar_cart", x: 3, y: 8, text: "farm_cart" },
    { sprite: "al_trough", x: 20, y: 16, text: "farm_trough" },
    { sprite: "aw_crown", x: 30, y: 5, text: "crown" },
    { sprite: "gold_pouch", x: 33, y: 17, text: "farm_pouch", gold: 195, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    { sprite: "aw_crown_b", x: 3, y: 5, decor: true },
    { sprite: "aw_crown", x: 18, y: 5, decor: true },
    { sprite: "aw_crown_b", x: 28, y: 2, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a crow on a snag in the north-east yard, the farm's cartwheel sunk in a drift by the south wall, green
    // in the yard, a crow by the barn side.
    { sprite: "cl6_crow_snag", x: 28, y: 4, animation: "cl6_crow_snag", speed: 0.45, decor: true },
    { sprite: "cl6_wheel_drift", x: 13, y: 19, text: "cl6_wheel_farm" },
    { sprite: "cl6_green_patch", x: 3, y: 12, walkable: true, flat: true, decor: true },
    { sprite: "cl6_fern", x: 33, y: 8, walkable: true, decor: true },
    { sprite: "cl6_tuft", x: 20, y: 8, walkable: true, decor: true },
    { sprite: "cl6_crow", x: 30, y: 16, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_tuft_b", x: 26, y: 10, walkable: true, decor: true },
    { sprite: "cl6_green_patch_b", x: 6, y: 9, walkable: true, flat: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift", f: "yard_wall" },

  // None: the Barrow Tortoise is the fight here.
  npcs: [
  ],
};
