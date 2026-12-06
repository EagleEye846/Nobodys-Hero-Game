// THE BLACK HEDGES: the FINALE for the embers, with the heaps, the digging and a storm in it (reworked
// 29 Nov 2026, draft). The farm's little fields, each walled with a hedge, and every hedge dead and black and
// dry as paper. Fire runs along a hedge from one end to the other: light one bramble and the whole line goes.
// Field one: a stump to start from, and the long west hedge. Field two: a crack just past the hedge (14,10),
// and the farm's old field brazier with a heap of ash on it (blow it off, light it). Field three is walled
// off with stones, and its only gap is the hedge (25,11). In the far field a pen of stones, and the hole in
// its wall has drifted shut with soft ash (28,7): Bramble digs it out, and only he fits through. In the pen
// a brazier (26,7): steer Bramble in with the ember and light it. Only from there will an ember reach the
// last hedge across the way out (35,5).
// THE STORM (`ashStorm`, every 26 s): the fields lie open to the wind, and when a storm clears it lays the
// heap back on the field brazier and PUTS IT OUT. So from the moment the field brazier is lit the ember has
// to be on its way: hedge, dig, in through the hole, pen brazier, before the next storm, or the field
// brazier is dark again and the next ember has to come all the way from the stump (blow the heap off and
// light it again). Proved with the ?play= walker (the whole line, and the brazier put out by a storm and
// lit again); nothing in here can shut you in (the storm and the wind post lay the heap back, dug stays dug).
// (draft, 30 Nov 2026, Patrick: "too easy") CAUGHT IN THE OPEN (ashRoad.js `drive`): the storms come every 20
// seconds, and at a storm's thickest the one you're steering had better be in a lee, or the wind knocks them flat
// and drives them back to the last lee they had (and it hurts); and if Bramble is out in the open with the ember,
// it's blown out. Only three lees in the whole farm: the old stump's hollow (3,9), the rick in field two (19,15),
// and the pen (its walls; the pen brazier, 26,7). So the whole ember line, from the stump past the crack to the
// field brazier (blow, light), on to the gap hedge, the dig, and Bramble in to the pen brazier, is one dash inside
// one calm (about 18 seconds from the storm laying the heap back to the next peak). Bramble in the pen is
// sheltered; the last leg (pen brazier to the hedge across the way out) is another short dash. Caught on the way:
// the ember's gone, you're back at the stump or the rick, and the storm has put the field brazier out again.
// Proved with the ?play= walker (the dash; and caught halfway, ember out, done again).
// Two monsters: a peatstack and a kindle beetle.
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_BLACK_HEDGES = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_black_hedges',
  // The room's name, for the Room Editor.
  name: "THE BLACK HEDGES",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad_orchard',
  vesWell: true,
  // (30 Nov 2026) 16, was 14: the storm is the clock now, and from the gap hedge to the pen brazier is 13 tiles.
  embers: { reach: 16 },
  // (draft, 29 Nov 2026) Open fields: the storms come over them (ashRoad.js).
  weather: 'ash_storm',
  // (draft, 30 Nov 2026) Every 20 seconds now, and caught in the open (ashRoad.js `drive`): see the header.
  ashStorm: { every: 20, lasts: 6, drive: true },

  tiles: [
    '######################################',
    '###WW##WWW#WWWWWWWWWWWWWWWWWWWW##WWW##',
    '#WWORWW...W.,.....,....f...R...W#,..W#',
    '#....,....R.....,......f....,...W....#',
    '#W......,.....,........f.........,.W##',
    '#...,........,.........f......,.......',
    '#W.......,........,....f.ffff.........',
    '#....,......,..........f.f.......,.W##',
    '#W.....,......,........f.f..f..,...O##',
    '#.........,........,...f.ffff......O##',
    '#W...,........*........f...........W##',
    '#.......,.......,.......,......,....##',
    '............,..........f.......,....##',
    '......,.......,......*.f..,.........W#',
    '#WWO.,......,.........,f.......,.....#',
    '#.......,.......,......f......,......#',
    '#W..,..........,.......f.....,.......#',
    '#......,......,........f.......,.....#',
    '#W...O#O##O,.....W,....f...,.O......O#',
    '##...######...R##O,....f.....####...##',
    '###WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
    '######################################',
  ],

  playerStart: { x: 1, y: 12 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: "aw_roof_farm", spawn: { x: 34, y: 12 } },
    { x: 37, y: 5, w: 1, h: 2, to: "aw_wood_end", spawn: { x: 1, y: 5 } },
  ],

  cutscenes: [
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    // Field one: the stump, and the long hedge down to field two (it all goes at once).
    { sprite: "aw_smoulder_stump", x: 3, y: 9, text: "smoulder_stump", emberSource: true, lee: true, animation: "aw_smoulder_stump", speed: 0.4 },
    { sprite: "aw_dead_brambles_b", x: 12, y: 2, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 3, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 12, y: 4, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 5, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 12, y: 6, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 7, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 12, y: 8, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 9, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 12, y: 10, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 11, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 12, y: 12, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 13, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 12, y: 14, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 15, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 12, y: 16, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 17, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 12, y: 18, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles", x: 12, y: 19, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    // Field two: the field brazier under a heap.
    { sprite: "aw_brazier", x: 18, y: 7, brazier: true, text: "field_brazier" },
    { sprite: "ar_drift", x: 18, y: 7, heap: 1, text: "heap" },
    { sprite: "ar_windpost", x: 15, y: 17, text: "windpost", ashReset: true, animation: "ar_windpost", speed: 0.35 },
    // The gaps in the stone wall into the far field: the hedge, and an open way north-west (row 11, x 24) once you're through.
    { sprite: "aw_dead_brambles", x: 23, y: 11, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    // The pen: a hole in its wall only Bramble fits through, and its brazier.
    { sprite: "hd_soft_drift", x: 28, y: 7, dig: "burrow", text: "pen_drift", dugText: "pen_hole", digText: "pen_dig" },
    { sprite: "aw_brazier", x: 26, y: 7, brazier: true, text: "pen_brazier", lee: true },
    // The last hedge, across the way out.
    { sprite: "aw_dead_brambles", x: 35, y: 5, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_dead_brambles_b", x: 35, y: 6, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "aw_crown", x: 5, y: 16, text: "crown" },
    { sprite: "aw_crown_b", x: 8, y: 1, decor: true },
    { sprite: "aw_crown", x: 29, y: 1, decor: true },
    { sprite: "aw_rick", x: 19, y: 15, text: "rick", lee: true },
    { sprite: "gold_pouch", x: 33, y: 17, text: "hedge_pouch", gold: 180, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak in the first field's far corner, a fallen trunk along the far field's south edge, green
    // in every field, a crow in the middle one. Nothing near a hedge, the brazier, the pen or the stump's way
    // to the hedge.
    { sprite: "cl6_great_snag", x: 3, y: 18, decor: true },
    { sprite: "cl6_fallen_trunk", x: 27, y: 18, decor: true },
    { sprite: "cl6_green_patch", x: 6, y: 15, walkable: true, flat: true, decor: true },
    { sprite: "cl6_tuft", x: 8, y: 3, walkable: true, decor: true },
    { sprite: "cl6_fern", x: 20, y: 17, walkable: true, decor: true },
    { sprite: "cl6_tuft_b", x: 30, y: 3, walkable: true, decor: true },
    { sprite: "cl6_crow", x: 16, y: 12, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_green_patch_b", x: 28, y: 12, walkable: true, flat: true, decor: true },
    { sprite: "cl6_tuft_b", x: 18, y: 15, walkable: true, decor: true },
    { sprite: "cl6_green_patch", x: 33, y: 15, walkable: true, flat: true, decor: true },
    { sprite: "cl6_fern", x: 2, y: 6, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift", "*": "crack", f: "field_wall" },

  // A peatstack in field two (x 14-21, row 3) and a kindle beetle in the far field (x 28-34, row 15).
  // No scenes here; both keep off the routes between the fires (rows 5-13).
  npcs: [
    { enemy: "peatstack", x: 17, y: 3, patrol: [14, 21], behaviour: "patrol" },
    { enemy: "kindle_beetle", x: 31, y: 15, patrol: [28, 34], behaviour: "patrol" },
  ],
};
