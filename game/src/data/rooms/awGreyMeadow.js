// THE GREY MEADOW: out of the wood, the farm's hay meadow, wide and rolling, the ash lying on it in long
// soft swells. And all through the grey, in drifts, the flowers are coming up: cornflowers, poppies, ox-eye
// daisies, pushing up through the ash where it's thin. The only colour since the sea. Old straw bee-skeps
// on their stand. meadow_shoot (x 21): Bramble covers a shoot back up so the wind won't get it.
// PUZZLE-FREE. A peatstack in the north and a furzepig in the south.
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_GREY_MEADOW = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_grey_meadow',
  // The room's name, for the Room Editor.
  name: "THE GREY MEADOW",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad',
  vesWell: true,

  tiles: [
    '########################################',
    '#####WWWWWWWWWW#######WWWWWWWWWWWW######',
    '###WW.....,......WWWWW....,.......WW####',
    '##W...,.....,.........,......,......W###',
    '##..,......,....,.........,.....,....W##',
    '#W.....,......,.....,......,.......,..W#',
    '#....,......,.....,.....,......,.......#',
    '#W..,.....,.....,......,.....,.....,...#',
    '#.......,......,.......,.......,.......#',
    '#W...,.....,.......,.......,.......,....',
    '#......,.......,.......,.......,........',
    '#W..,.......,......,.......,......,....#',
    '#.......,.......,.......,......,.......#',
    '#W...,......,.......,.......,.......,..#',
    '##.......,.......,.......,......,....W##',
    '##W..,......,.......,.......,.......W###',
    '###....,........,.......,.......,..W####',
    '####W.......,.......,.......,....WW#####',
    '#####WW..,......,......,......WWW#######',
    '#######WWW....,.......WWWWWWWW##########',
    '##########WW...WWWWWWW##################',
    '############..##########################',
  ],

  playerStart: { x: 12, y: 20 },

  doors: [
    { x: 12, y: 21, w: 2, h: 1, to: "aw_marked_oak", spawn: { x: 12, y: 1 } },
    { x: 39, y: 9, w: 1, h: 2, to: "aw_mill_race", spawn: { x: 1, y: 12 } },
  ],

  // (27 Nov 2026) No scenes on the floor any more: both are optional looks now (Z on the shoot at 23,10:
  // meadow_shoot; Z on the blue flowers up by the north rock at 12,4: banter_got_out).
  cutscenes: [
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    // (draft, 23 Nov 2026) THE KITE HILL (the hill in the inn's old picture, with the girl and her kite): an old
    // post on the rise with a stub of string knotted round it, and on a burnt branch by it, the first of
    // Highflyer's three lost bows (kite_bow_ribbon; the star detour, chapter 6's star guardian).
    { sprite: 'gh_kite_post', x: 27, y: 3, text: 'kite_post' },
    { sprite: 'gh_bow_branch', x: 28, y: 4, text: 'kite_branch', gives: 'kite_bow_ribbon', notice: true, taken: { sprite: 'gh_bow_branch_bare', text: 'kite_branch_bare' } },
    { sprite: "aw_flowers_blue", x: 8, y: 6, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 9, y: 7, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 7, y: 7, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 15, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 16, y: 13, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 14, y: 13, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 26, y: 5, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 27, y: 6, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 25, y: 6, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 31, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 32, y: 13, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 19, y: 16, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 5, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 4, y: 11, walkable: true, flat: true, text: "meadow_flowers" },
    // More drifts of them, where the ash lies thin along the swells (dressing).
    { sprite: "aw_flowers_red", x: 3, y: 13, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 4, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 6, y: 6, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 7, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 8, y: 8, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 9, y: 8, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 10, y: 6, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 11, y: 3, walkable: true, flat: true, text: "meadow_flowers" },
    // (draft, 27 Nov 2026) Optional: Z on these flowers (on their own, up by the north rock) plays
    // banter_got_out (Bramble listens to the ash for cows). After it, they read as usual.
    { sprite: "aw_flowers_blue", x: 12, y: 4, walkable: true, flat: true, text: "meadow_flowers", notice: true, playScene: "banter_got_out", until: "banter_got_out" },
    { sprite: "aw_flowers_blue", x: 12, y: 4, walkable: true, flat: true, text: "meadow_flowers", after: "banter_got_out" },
    { sprite: "aw_flowers_white", x: 13, y: 13, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 13, y: 14, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 14, y: 4, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 14, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 16, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 17, y: 17, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 18, y: 15, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 18, y: 16, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 19, y: 17, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 21, y: 17, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 22, y: 18, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 24, y: 16, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 25, y: 5, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 25, y: 7, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 25, y: 16, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 25, y: 17, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 27, y: 11, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 29, y: 5, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 29, y: 6, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 29, y: 7, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 29, y: 11, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 30, y: 11, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 31, y: 10, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_white", x: 31, y: 14, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 33, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 34, y: 12, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 35, y: 10, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_red", x: 36, y: 9, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 37, y: 8, walkable: true, flat: true, text: "meadow_flowers" },
    { sprite: "aw_flowers_blue", x: 37, y: 9, walkable: true, flat: true, text: "meadow_flowers" },
    // The shoot Bramble covers over (meadow_shoot, optional: Z on it): after it, the little mound he made.
    { sprite: "ar_shoot", x: 23, y: 10, walkable: true, flat: true, text: "meadow_shoot", notice: true, playScene: "meadow_shoot", until: "meadow_shoot" },
    { sprite: "ar_drift", x: 23, y: 10, walkable: true, flat: true, text: "shoot_covered", after: "meadow_shoot" },
    { sprite: "al_skep", x: 34, y: 4, text: "skeps" },
    { sprite: "al_skep", x: 35, y: 5, text: "skeps" },
    { sprite: "aw_crown", x: 3, y: 3, text: "crown" },
    { sprite: "aw_crown_b", x: 36, y: 2, decor: true },
    { sprite: "aw_crown", x: 6, y: 19, decor: true },
    { sprite: "aw_crown_b", x: 25, y: 20, decor: true },
    { sprite: "col_flower_poppy", x: 30, y: 17, walkable: true, flat: true, gives: "flower_poppy", taken: { gone: true } },
    { sprite: "gold_pouch", x: 36, y: 15, text: "meadow_pouch", gold: 150, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak at the meadow's top edge over the flowers, a fungus stump by the north rock, a fallen
    // trunk along the south, two crows in the grey.
    { sprite: "cl6_great_snag", x: 6, y: 4, decor: true },
    { sprite: "cl6_bracket_stump", x: 15, y: 2, decor: true },
    { sprite: "cl6_fallen_trunk", x: 8, y: 18, decor: true },
    { sprite: "cl6_crow", x: 26, y: 8, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_crow", x: 12, y: 9, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift" },

  // A peatstack in the north (x 27-34, row 3) and a furzepig in the south (x 26-33, row 16).
  // Both keep east of x 25: meadow_shoot's walks keep to x 22-24, rows 9-11 (round the shoot);
  // banter_got_out's to x 11-13, rows 3-5.
  npcs: [
    { enemy: "peatstack", x: 30, y: 3, patrol: [27, 34], behaviour: "patrol" },
    { enemy: "furzepig", x: 29, y: 16, patrol: [26, 33], behaviour: "wander" },
  ],
};
