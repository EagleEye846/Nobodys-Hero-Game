// THE MARKED OAK: the bottom of the hollow, a dell, and in it the biggest tree in the wood: an oak,
// dead and standing, too big for the ash to bury. At its foot the bark is cut away to the pale wood in a
// blaze, and on the blaze, the first mark of the six heroes: an arrow (the oldest, grown over at the
// edges), and under it six marks by six different hands, years apart. And one more, fresh and badly
// cut. the_marks_on_the_oak plays as you come up to it. A save point under the oak. Up the rock steps
// behind it (b, then B), a purse in the roots. PUZZLE-FREE, no monsters (a rest).
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_MARKED_OAK = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_marked_oak',
  // The room's name, for the Room Editor.
  name: "THE MARKED OAK",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad_orchard',
  vesWell: true,

  tiles: [
    '############..############',
    '#######WWWW#..#WWWW#######',
    '#####WW....W..W....WW#####',
    '####W..,...OW,....,..WW###',
    '###W..bB...W.........,O###',
    '###O.,bb......,.......##W#',
    '##WW....,.............##W#',
    '##.....,........,.....##W#',
    '##W.........:..:......##W#',
    '##...,......::::.....,##W#',
    '##WWR.....:::..:::....WWW#',
    '#W.....,.::........,....W#',
    '.......:::......,.......W#',
    '::::::::.....,.........,W#',
    '#W....,.......,......R#W##',
    '##W...R......,.O.....#W###',
    '###.WR#...O....#...WWW####',
    '#####WWW###....WWWW#######',
    '########WWWWWWW###########',
    '##########################',
  ],

  playerStart: { x: 1, y: 12 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: "aw_woodwards_way", spawn: { x: 32, y: 16 } },
    { x: 12, y: 0, w: 2, h: 1, to: "aw_grey_meadow", spawn: { x: 12, y: 20 } },
  ],

  cutscenes: [
    // The marks: a band right down x 7, across every way in from the west door.
    // (27 Nov 2026) The old banter by the save point is an optional look now (Z on the oak, after the marks).
    { x: 7, y: 2, w: 1, h: 15, scene: "the_marks_on_the_oak" },
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    // (draft, 27 Nov 2026) After the marks, Z on the oak plays banter_worth_cutting (optional: Bramble goes up
    // on his toes to the badly cut seven, and gets a splinter). Before and after, it reads as usual.
    { sprite: "aw_marked_oak", x: 11, y: 6, text: "marked_oak", until: "the_marks_on_the_oak" },
    { sprite: "aw_marked_oak", x: 11, y: 6, text: "marked_oak", notice: true, playScene: "banter_worth_cutting", after: "the_marks_on_the_oak", until: "banter_worth_cutting" },
    { sprite: "aw_marked_oak", x: 11, y: 6, text: "marked_oak", after: "banter_worth_cutting" },
    { sprite: "savepoint", x: 17, y: 8, save: true },
    // (draft, 29 Nov 2026) A green updraft by the save, for Highflyer's trail (the Grey Meadow's bow is next door).
    { sprite: 'travel_draft', x: 17, y: 9, travel: 'marked_oak', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    { sprite: "gold_pouch", x: 6, y: 4, text: "roots_pouch", gold: 180, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    { sprite: "aw_crown_b", x: 20, y: 4, text: "crown" },
    { sprite: "aw_crown", x: 4, y: 14, text: "crown" },
    { sprite: "aw_crown", x: 19, y: 14, text: "crown" },
    { sprite: "col_flower_harebell", x: 21, y: 9, walkable: true, flat: true, gives: "flower_harebell", taken: { gone: true } },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // the dell kept green: grass and ferns round the oak, a fungus stump by the south rock, a trunk come down
    // by the south way in, a crow.
    { sprite: "cl6_green_patch", x: 4, y: 9, walkable: true, flat: true, decor: true },
    { sprite: "cl6_fern", x: 21, y: 12, walkable: true, decor: true },
    { sprite: "cl6_tuft", x: 4, y: 11, walkable: true, decor: true },
    { sprite: "cl6_bracket_stump", x: 17, y: 16, decor: true },
    { sprite: "cl6_crow", x: 12, y: 5, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_fallen_trunk", x: 12, y: 17, decor: true },
    { sprite: "cl6_green_patch_b", x: 18, y: 13, walkable: true, flat: true, decor: true },
    { sprite: "cl6_tuft_b", x: 9, y: 4, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift", b: "woods_step", B: "woods_step" },

  // None: a rest.
  npcs: [
  ],
};
