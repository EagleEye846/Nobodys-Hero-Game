// THE CHARCOAL RING: the TEACH room for the embers (src/overworld/embers.js). A round clearing in the
// buried wood, ringed by tree crowns, where the charcoal burners worked: in the middle their clamp, a dome
// of turf over a stack of wood, still smouldering a hundred years on. bramble_takes_ember (as you come up to
// it): Bramble gets an ember out of its side, in his bare hands, and it doesn't hurt him. The way on east
// is through a gap choked with dead brambles (x 25), near enough to carry an ember to. In the north-west a
// nook hedged off with more brambles has a purse in it: too far for one ember, unless Bramble warms it at
// the crack on the way (8,7). One kindle beetle, out in the south-east.
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_CHARCOAL_RING = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_charcoal_ring',
  // The room's name, for the Room Editor.
  name: "THE CHARCOAL RING",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad_orchard',
  vesWell: true,
  embers: { reach: 14, handAfter: "bramble_takes_ember" },

  tiles: [
    '##############################',
    '#########WWWWWWWWWWW##########',
    '####WWWWW..,....,...WWWW######',
    '###W.....,....,.......,.WW####',
    '##W.,.....,......,.......W####',
    '##W....,...............,.WWWWW',
    '#WW..........,...........W....',
    '#W.....,*..........,.....W....',
    '#.............,........:::::::',
    '#W....,.......:::::::::::.....',
    '##........,..::...,.....W.....',
    '##W.....,...::.........,WWWWWW',
    '###W.......::.....,.....W#####',
    '####W...,..::...........W#####',
    '#####W.....::.....,....W######',
    '######WW...::....,....W#######',
    '########WW.::......WWW########',
    '##########W::..WWWW###########',
    '###########::..W##############',
    '##############..##############',
  ],

  playerStart: { x: 14, y: 18 },

  doors: [
    { x: 14, y: 19, w: 2, h: 1, to: "aw_last_lane", spawn: { x: 18, y: 1 } },
    { x: 29, y: 8, w: 1, h: 2, to: "aw_woodwards_way", spawn: { x: 1, y: 4 } },
  ],

  cutscenes: [
    // (27 Nov 2026) The lesson plays as you come up into the clearing: a band right across the way in from the
    // lane (row 16, x 10-18). The old banter in the north-west is an optional look now (the burners' axe, below).
    { x: 10, y: 16, w: 9, h: 1, scene: "bramble_takes_ember" },
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    // The clamp is the fire here: Z on it and Bramble takes an ember out of its side vent.
    { sprite: "aw_clamp", x: 13, y: 9, text: "clamp", emberSource: true, animation: "aw_clamp", speed: 0.5 },
    // The gap east, choked with dead brambles (both burn together).
    { sprite: "aw_dead_brambles", x: 25, y: 8, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 25, y: 9, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    // The nook in the north-west and its purse.
    { sprite: "aw_dead_brambles_b", x: 4, y: 5, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 5, y: 5, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 6, y: 4, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 6, y: 3, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "gold_pouch", x: 4, y: 3, text: "burners_pouch", gold: 165, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    { sprite: "aw_crown", x: 3, y: 10, text: "crown" },
    { sprite: "aw_crown_b", x: 20, y: 3, text: "crown" },
    { sprite: "aw_crown", x: 19, y: 14, text: "crown" },
    { sprite: "aw_crown_b", x: 6, y: 14, text: "crown" },
    // The burners' old axe, left in its stump. (draft, 27 Nov 2026) Once Bramble has an ember, Z on it plays
    // banter_nobody_clapped (optional: he tries to pull the axe out, like a sword from a stone, and can't).
    // Before and after, it reads as usual (three copies: before, the scene, after).
    { sprite: "al_stump_axe", x: 8, y: 13, text: "burners_axe", until: "bramble_takes_ember" },
    { sprite: "al_stump_axe", x: 8, y: 13, text: "burners_axe", notice: true, playScene: "banter_nobody_clapped", after: "bramble_takes_ember", until: "banter_nobody_clapped" },
    { sprite: "al_stump_axe", x: 8, y: 13, text: "burners_axe", after: "banter_nobody_clapped" },
    { sprite: "col_flower_heather", x: 22, y: 13, walkable: true, flat: true, gives: "flower_heather", taken: { gone: true } },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // dressing only (the dome and its turf are left as they are): ferns and green coming back round the
    // clearing's edge, a crow by the way out.
    { sprite: "cl6_fern", x: 3, y: 8, walkable: true, decor: true },
    { sprite: "cl6_tuft", x: 10, y: 4, walkable: true, decor: true },
    { sprite: "cl6_green_patch", x: 19, y: 6, walkable: true, flat: true, decor: true },
    { sprite: "cl6_tuft_b", x: 11, y: 16, walkable: true, decor: true },
    { sprite: "cl6_crow", x: 22, y: 12, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_green_patch_b", x: 6, y: 11, walkable: true, flat: true, decor: true },
    { sprite: "cl6_fern", x: 22, y: 4, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift", "*": "crack" },

  // A kindle beetle rolls its ball about the south-east (x 19-23, row 11), clear of the
  // bramble_takes_ember trigger (row 16, the way in from the lane) and its walks (x 13-18, rows 10-16).
  // banter_nobody_clapped keeps to x 6-9, rows 12-14, by the axe.
  npcs: [
    { enemy: "kindle_beetle", x: 21, y: 11, patrol: [19, 23], behaviour: "patrol" },
  ],
};
