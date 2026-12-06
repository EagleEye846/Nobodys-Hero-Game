// THE WOOD'S END: the last of the buried wood, where the ground rises bare toward the camps. The
// woodwards' boundary stone, a line cut on each face. And up on the rise, their beacon: a cairn with an
// iron cradle of old wood on top, that they lit at dusk to call folk home out of the wood. Nobody has lit
// it for a hundred years. Optional: carry an ember up to it from the stump (warm it at the cracks on the
// way), and it burns; beacon_answers: far back south, over Hearth, a thread of smoke goes up thicker.
// Somebody has put more on their fire. A charcur by the boundary stone. Out east: the six heroes' last
// camp (area 4, camps_cairn).
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_WOOD_END = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_wood_end',
  // The room's name, for the Room Editor.
  name: "THE WOOD'S END",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad',
  vesWell: true,
  embers: { reach: 10 },

  tiles: [
    '##############################',
    '####WWW#W#######WWWWWWWWW#####',
    '####...WOW#WWW#W.bbBB,...W####',
    '##WW..,...W..,WO.bbBB...,O####',
    '#W.......,.......bb......W####',
    '.....,........,..........,##W#',
    '...,.......,......,.......WWW#',
    '#WW....,......,.......,....OO#',
    '#....,......,......,.......,.#',
    '#W.......,.......,........,...',
    '#.....,.......,......,........',
    '#W..,......,.......,......,..#',
    '#.......,......,.......,....##',
    '#WWW.,.....*........*.....,R##',
    '#......,.......,..........R#W#',
    '#W..,......,.......,.....,#W##',
    '##.....,#O....R#...#..,.O#W###',
    '###WW...##R#####O###...WWW####',
    '#####WWWWWWWWWWWWWWWWWW#######',
    '##############################',
  ],

  playerStart: { x: 1, y: 5 },

  doors: [
    { x: 0, y: 5, w: 1, h: 2, to: "aw_black_hedges", spawn: { x: 36, y: 5 } },
    // Out to the six heroes' last camp (area 4).
    { x: 29, y: 9, w: 1, h: 2, to: "camps_cairn", spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [
    // The beacon's answer plays when you light it (its switch `beacon`): you're standing by it when you do.
    // (27 Nov 2026) The old banter here is an optional look now (Z on the boundary stone, after the tortoise).
    { x: 17, y: 2, w: 8, h: 4, scene: "beacon_answers", when: "beacon" },
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    { sprite: "aw_smoulder_stump", x: 4, y: 15, text: "smoulder_stump", emberSource: true, animation: "aw_smoulder_stump", speed: 0.4 },
    { sprite: "aw_beacon", x: 22, y: 3, brazier: "beacon", text: "beacon" },
    { sprite: "gold_pouch", x: 19, y: 2, text: "rise_pouch", gold: 135, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    // (draft, 27 Nov 2026) After the Barrow Tortoise, Z on the boundary stone plays banter_warm_pocket (optional:
    // Bramble keeps checking his pocket for the bean pod). Before and after, it reads as usual.
    { sprite: "aw_boundary_stone", x: 15, y: 9, text: "boundary_stone", until: ["tortoise_spared", "tortoise_beaten"] },
    { sprite: "aw_boundary_stone", x: 15, y: 9, text: "boundary_stone", notice: true, playScene: "banter_warm_pocket", after: ["tortoise_spared", "tortoise_beaten"], until: "banter_warm_pocket" },
    { sprite: "aw_boundary_stone", x: 15, y: 9, text: "boundary_stone", after: "banter_warm_pocket" },
    { sprite: "aw_crown_b", x: 5, y: 3, text: "crown" },
    { sprite: "aw_crown", x: 9, y: 11, text: "crown" },
    { sprite: "col_flower_clover", x: 25, y: 15, walkable: true, flat: true, gives: "flower_clover", taken: { gone: true } },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak up in the north-west, a fallen trunk along the south edge, both off the ember's way
    // from the stump to the beacon; green coming back on the bare rise.
    { sprite: "cl6_great_snag", x: 8, y: 4, decor: true },
    { sprite: "cl6_fallen_trunk", x: 6, y: 17, decor: true },
    { sprite: "cl6_green_patch", x: 13, y: 9, walkable: true, flat: true, decor: true },
    { sprite: "cl6_tuft", x: 26, y: 7, walkable: true, decor: true },
    { sprite: "cl6_fern", x: 2, y: 11, walkable: true, decor: true },
    { sprite: "cl6_crow", x: 16, y: 16, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_tuft_b", x: 21, y: 10, walkable: true, decor: true },
    { sprite: "cl6_green_patch_b", x: 6, y: 8, walkable: true, flat: true, decor: true },
    { sprite: "cl6_fern", x: 25, y: 15, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift", "*": "crack", b: "woods_step", B: "woods_step" },

  // A charcur by the boundary stone (x 20-26, row 11), clear of the beacon rise (rows 1-5) and of
  // banter_warm_pocket's walks (x 14-16, rows 8-10).
  npcs: [
    { enemy: "charcur", x: 23, y: 11, patrol: [20, 26], behaviour: "patrol" },
  ],
};
