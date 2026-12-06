// THE THRESHING FLOOR: where the ash heaps (Ves's gust, from the Ash Road) meet the embers. The farm's
// round threshing floor of old cobbles, a rick gone black, a flail where it was dropped. The track east
// goes through a gap in a rock spur, and in the gap the ground has split and still burns (21,8). Past it,
// brambles choke the way to the farmyard (30,8). The only fire this side is a stump by the way in (3,6),
// too far from the brambles. Between, in a nook, the farm's corn-drying kiln, a heap of ash drifted over
// its mouth (12,6): blow it off from the south and the kiln can be lit. A slot runs up into the spur from
// the south field to the crack, with a heap in it (21,10): blown from below, it smothers the crack. The
// catch: the ember warms at the crack, and once the crack is smothered there's nothing burning between
// the kiln and the brambles. So: light the kiln, then leave Bramble holding the ember by the crack (steer
// him there with E) while Ves blows the heap into it from the slot, and then walk on together. Blow it
// first, or take Bramble round with you, and the ember dies on the way (the wind post puts the heaps and
// the crack back). A charcur on the far side.
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_THRESHING_FLOOR = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_threshing_floor',
  // The room's name, for the Room Editor.
  name: "THE THRESHING FLOOR",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad_cinders',
  vesWell: true,
  embers: { reach: 9 },

  tiles: [
    '##################################',
    '#######WWWW#WWWWWWWW#W######W###W#',
    '#######....W...O...W#W##W..,O...WW',
    '##W#WWW....W...W...W#W#WR........W',
    '#WRW.......W.......WWWW..,.......W',
    '#....,...WRW.......WWW.......,...W',
    '#W.........W,.....WWWW..,........W',
    '#.....,......,.....O#W......RWWWWW',
    '.....................*............',
    '..,.........,.......#.#.....,WWWWW',
    '#W...XXXXXX......,..#.#..........W',
    '#...XXXXXXXX........#.#.....,....W',
    '#..XXXXXXXXXX.....,...#..,.......W',
    '#W.XXXXXXXXXX.....OWWWW......,...W',
    '#...XXXXXXXX...,....#W#.....,...W#',
    '##W#.XXXXXXO...#....#W#...#..,WW##',
    '###W......##...##.,.#W#...WWWW####',
    '####WWWWWWWWWWWWWWWWWWWWWWWWW#####',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: "aw_mill_race", spawn: { x: 34, y: 12 } },
    { x: 33, y: 8, w: 1, h: 1, to: "aw_roof_farm", spawn: { x: 1, y: 12 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) Banter triggers are whole bands across the room (a line you cross), not a patch.
    // (draft) Chapter 6 banter (src/data/scenes/ch6Banter.js): optional, plays once.
    { x: 32, y: 0, w: 1, h: 18, scene: "banter_long_minute" },
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    { sprite: "aw_smoulder_stump", x: 3, y: 6, text: "smoulder_stump", emberSource: true, animation: "aw_smoulder_stump", speed: 0.4 },
    { sprite: "aw_kiln", x: 12, y: 6, brazier: true, text: "kiln" },
    // The heaps after the kiln, so the one on its mouth is drawn over it (Z on the kiln blows the heap off first).
    { sprite: "ar_drift", x: 12, y: 6, heap: 1, text: "heap" },
    { sprite: "ar_drift", x: 21, y: 10, heap: 1, text: "heap" },
    { sprite: "aw_dead_brambles", x: 30, y: 8, burns: true, text: "dead_brambles", scorch: "aw_scorch" },
    { sprite: "ar_windpost", x: 2, y: 11, text: "windpost", ashReset: true, animation: "ar_windpost", speed: 0.35 },
    { sprite: "aw_rick", x: 15, y: 13, text: "rick" },
    { sprite: "aw_flail", x: 7, y: 9, text: "flail" },
    { sprite: "aw_bench_stone", x: 5, y: 16, text: "bench_stone" },
    { sprite: "gold_pouch", x: 26, y: 3, text: "floor_pouch", gold: 165, taken: { sprite: "gold_pouch_empty", text: "gold_pouch_empty" } },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a fungus stump in the north-west corner and a fallen trunk along the south, both off the way from the
    // stump to the kiln, the crack and the brambles; a crow picking at old grain on the floor, green about.
    { sprite: "cl6_bracket_stump", x: 8, y: 2, decor: true },
    { sprite: "cl6_fallen_trunk", x: 8, y: 16, decor: true },
    { sprite: "cl6_tuft", x: 16, y: 3, walkable: true, decor: true },
    { sprite: "cl6_fern", x: 1, y: 14, walkable: true, decor: true },
    { sprite: "cl6_green_patch", x: 26, y: 4, walkable: true, flat: true, decor: true },
    { sprite: "cl6_crow", x: 6, y: 11, walkable: true, animation: "cl6_crow", speed: 0.3, decor: true },
    { sprite: "cl6_tuft_b", x: 25, y: 14, walkable: true, decor: true },
    { sprite: "cl6_green_patch_b", x: 16, y: 15, walkable: true, flat: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift", "*": "crack", X: "threshing_floor" },

  // A charcur on the far side (x 24-31, row 13), clear of the track (row 8) and the gust lines.
  npcs: [
    { enemy: "charcur", x: 27, y: 13, patrol: [24, 31], behaviour: "patrol" },
  ],
};
