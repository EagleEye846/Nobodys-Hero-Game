// THE WOODWARD'S WAY: the TWIST for the embers. The woodwards' path down off the high wood into the
// hollow, three long runs and two slips between them, and along it, on posts, the iron fire-baskets the
// woodwards lit to see the way home by. One ember can't go the whole way down: light each basket as you
// pass and it keeps the fire for you (Bramble warms the ember at it). Two cracks in the slips help. At the
// bottom the way out east is choked with brambles. (29 Nov 2026) The middle run's basket (18,10) is full of
// drifted ash: Ves has to blow it out before it takes the fire, the heaps and the embers together for the first
// time (the ember doesn't cool while you stand). Once they're all lit, the way you came down is a line of
// fires on the dark slope behind you. A cinder adder and an ashling on the middle run.
// (draft, 30 Nov 2026, Patrick: "too easy") THE DRAUGHT (embers.js `fuse`): a cold draught pours down this slope,
// and here the ember burns down even while Bramble stands (6 seconds from full, on top of the walking), so each
// leg between fires is a run: light the basket, warm at it, and go. The longest legs (the middle run's basket by
// way of the crack at 27,7, and the slip down past the crack at 5,14 to the bottom run) only go running; walk
// them, or stand about at the ash-choked basket, and the ember's out and the next one comes from the stump at the
// top (the baskets you lit stay lit, so the way back down is a relay of its own). The sign at the top says so.
// Proved with the ?play= walker: run, it goes the whole way; walked, it dies on the slip to the bottom run.
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_WOODWARDS_WAY = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_woodwards_way',
  // The room's name, for the Room Editor.
  name: "THE WOODWARD'S WAY",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad_orchard',
  vesWell: true,
  // (draft, 30 Nov 2026) The draught: the ember burns down standing too (embers.js `fuse`; only in this room).
  embers: { reach: 10, fuse: 6 },

  tiles: [
    '##################################',
    '#WWWWWWWWWWWWWWWWWWWWWWWWW#WWW####',
    '#..,......,.....,......,..#...W###',
    '......,.....,........,....W..,.W##',
    '.....,....,......,.......,.....W##',
    '#WW..W.WWWWWWWWW..W.W.WWW.,....W##',
    '###.W###########WW########...,.W##',
    '##################W#######.*..W###',
    '#####W###WW#W#W##W.######...,.W###',
    '#####.WWW..W.W.WW..WWWWWW..,...W##',
    '###WW..,.......,......,.......,W##',
    '###...,.....,........,.....,...W##',
    '####.,...W.WWW..WWWWWWW..WWWWWWW##',
    '####..,.WW####WW#######WW#########',
    '####.*....########WW########WW####',
    '####W..,.WWWWWWWWW..WWWWWWWW..WWWW',
    '####W....,.......,.........,......',
    '#####..,.....,.......,.......,....',
    '#####W###,......,.......,........#',
    '######WWWW..WWWWWWWWWW..WWWWWWWWW#',
    '##########WW##########WW##########',
  ],

  playerStart: { x: 1, y: 4 },

  doors: [
    { x: 0, y: 3, w: 1, h: 2, to: "aw_charcoal_ring", spawn: { x: 28, y: 8 } },
    { x: 33, y: 16, w: 1, h: 2, to: "aw_marked_oak", spawn: { x: 1, y: 12 } },
  ],

  // (27 Nov 2026) No scenes on the floor: the banter at the bottom is an optional look now (the stump at 32,18).
  cutscenes: [
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    // A stump still smouldering at the top, for the fire to start from.
    { sprite: "aw_smoulder_stump", x: 3, y: 2, text: "smoulder_stump", emberSource: true, animation: "aw_smoulder_stump", speed: 0.4 },
    // The woodwards' fire-baskets, one along each run (and their posts: solid).
    { sprite: "aw_brazier", x: 13, y: 2, brazier: true, text: "fire_basket" },
    { sprite: "aw_brazier", x: 23, y: 2, brazier: true, text: "fire_basket" },
    { sprite: "aw_brazier", x: 18, y: 10, brazier: true, text: "fire_basket" },
    // (draft, 29 Nov 2026) Ash has drifted into the middle run's basket: Ves blows it out before it will take the fire.
    { sprite: "ar_drift", x: 18, y: 10, heap: 1, text: "heap" },
    { sprite: "aw_brazier", x: 9, y: 10, brazier: true, text: "fire_basket" },
    { sprite: "aw_brazier", x: 15, y: 16, brazier: true, text: "fire_basket" },
    { sprite: "aw_brazier", x: 24, y: 16, brazier: true, text: "fire_basket" },
    // The way out, choked.
    { sprite: "aw_dead_brambles", x: 30, y: 16, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 30, y: 17, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 30, y: 18, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "ar_signpost", x: 6, y: 2, text: "woodward_sign" },
    // (draft, 27 Nov 2026) A flat old stump at the bottom of the way, past the brambles (so only once the relay's
    // done). Z on it the first time plays banter_baskets_lit (optional: Bramble climbs up on it to see every basket
    // he lit, back up the slope, and comes down less well than he went up). In the corner, off the way to the door.
    { sprite: "cl6_bracket_stump", x: 32, y: 18, text: "woodward_stump", notice: true, playScene: "banter_baskets_lit", until: "banter_baskets_lit" },
    { sprite: "cl6_bracket_stump", x: 32, y: 18, text: "woodward_stump", after: "banter_baskets_lit" },
    { sprite: "aw_crown_b", x: 28, y: 3, text: "crown" },
    { sprite: "gold_pouch", x: 5, y: 11, text: "woods_pouch", gold: 135, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    // Crowns of the buried wood standing up out of the drifts between the runs (dressing).
    { sprite: "aw_crown", x: 7, y: 8, decor: true },
    { sprite: "aw_crown_b", x: 13, y: 7, decor: true },
    { sprite: "aw_crown", x: 21, y: 8, decor: true },
    { sprite: "aw_crown_b", x: 12, y: 14, decor: true },
    { sprite: "aw_crown", x: 19, y: 14, decor: true },
    { sprite: "aw_crown_b", x: 27, y: 14, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // only things you walk through, so no run gets longer: ferns and grass along the woodwards' path, a crow
    // on the top run.
    { sprite: "cl6_tuft", x: 6, y: 3, walkable: true, decor: true },
    { sprite: "cl6_fern", x: 27, y: 4, walkable: true, decor: true },
    { sprite: "cl6_green_patch", x: 12, y: 11, walkable: true, flat: true, decor: true },
    { sprite: "cl6_tuft_b", x: 22, y: 17, walkable: true, decor: true },
    { sprite: "cl6_fern", x: 7, y: 17, walkable: true, decor: true },
    { sprite: "cl6_crow", x: 11, y: 3, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_green_patch_b", x: 28, y: 17, walkable: true, flat: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift", "*": "crack" },

  // A cinder adder on the middle run (x 22-28, row 11) and an ashling on the bottom run
  // (x 19-27, row 18). banter_baskets_lit's walks keep to x 30-32, rows 16-18, east of both.
  npcs: [
    { enemy: "cinder_adder", x: 25, y: 11, patrol: [22, 28], behaviour: "patrol" },
    { enemy: "ashling", x: 22, y: 18, patrol: [19, 27], behaviour: "wander" },
  ],
};
