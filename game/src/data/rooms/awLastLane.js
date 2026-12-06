// THE LAST LANE: where Hearth's north trench gives out, the old farm track goes on north on its own,
// sunk between banks of ash, and opens out at the top onto the first sight of the buried wood: the crowns of
// the trees standing up out of the grey like the posts of a drowned pier, as far as you can see. In the
// lane, where it stopped a hundred years ago, the farm's hay wain, its load burnt black. PUZZLE-FREE, no
// monsters (the first room of the area). woods_under_ash plays at the top of the lane (row 9).
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_LAST_LANE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_last_lane',
  // The room's name, for the Room Editor.
  name: "THE LAST LANE",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad_orchard',
  vesWell: true,

  tiles: [
    '##################..########',
    '##########WWWWWWWW..WWWW####',
    '########WW.,.....,..,...WW##',
    '######WW...,........,.....W#',
    '#####W..,.......,.....,....#',
    '####W.....,...........,....#',
    '####......,...:::.....,...W#',
    '###W....,....::::.......,W##',
    '###.....,...::..::.....,.W##',
    '###W.......::......,...W####',
    '####W.....::...,......W#####',
    '#####WW...:.........WW######',
    '#######W..::....WWWW########',
    '########W..:..WW############',
    '#########W.::.W#############',
    '#########W..:.W#############',
    '##########.::.W#############',
    '#########W.:..##############',
    '##########.::.W#############',
    '#########W..:..W############',
    '#########W..::.W############',
    '###########..###############',
  ],

  playerStart: { x: 11, y: 20 },

  doors: [
    // From Hearth's north trench (area 2), where the digging stops at the rope.
    { x: 11, y: 21, w: 2, h: 1, to: "hearth_north_trench", spawn: { x: 7, y: 1 } },
    { x: 18, y: 0, w: 2, h: 1, to: "aw_charcoal_ring", spawn: { x: 14, y: 18 } },
  ],

  cutscenes: [
    // The first sight of the wood, as the lane comes up out of its cutting (a band right across, row 9).
    // (27 Nov 2026) The old banter at the top is an optional look now (the tree crown at 14,2, below).
    { x: 3, y: 9, w: 22, h: 1, scene: "woods_under_ash" },
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    { sprite: "aw_wain", x: 16, y: 9, text: "wain" },
    { sprite: "aw_crown", x: 5, y: 5, text: "crown" },
    { sprite: "aw_crown_b", x: 21, y: 4, text: "crown" },
    { sprite: "aw_crown", x: 9, y: 3, text: "crown" },
    { sprite: "aw_crown_b", x: 24, y: 7, text: "crown" },
    // (draft, 27 Nov 2026) Optional: Z on this crown plays banter_top_of_a_wood (Bramble knocks on the top of a
    // tree, and the tree drops a twig on him). It's past the row 9 band, so woods_under_ash has always played.
    { sprite: "aw_crown", x: 14, y: 2, text: "crown", notice: true, playScene: "banter_top_of_a_wood", until: "banter_top_of_a_wood" },
    { sprite: "aw_crown", x: 14, y: 2, text: "crown", after: "banter_top_of_a_wood" },
    { sprite: "al_shoe", x: 11, y: 15, text: "lane_shoe", walkable: true, flat: true },
    { sprite: "gold_pouch", x: 4, y: 8, text: "woods_pouch", gold: 105, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak on the lane's east bank, a crow on a snag on the west, ferns and green down the sunk
    // lane.
    { sprite: "cl6_great_snag", x: 24, y: 4, text: "cl6_oak_lane" },
    { sprite: "cl6_crow_snag", x: 6, y: 4, animation: "cl6_crow_snag", speed: 0.45, decor: true },
    { sprite: "cl6_fern", x: 9, y: 12, walkable: true, decor: true },
    { sprite: "cl6_tuft", x: 12, y: 17, walkable: true, decor: true },
    { sprite: "cl6_green_patch", x: 17, y: 5, walkable: true, flat: true, decor: true },
    { sprite: "cl6_crow", x: 20, y: 6, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_tuft_b", x: 4, y: 7, walkable: true, decor: true },
    { sprite: "cl6_green_patch_b", x: 11, y: 10, walkable: true, flat: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift" },

  // None: the first room of the area.
  npcs: [
  ],
};
