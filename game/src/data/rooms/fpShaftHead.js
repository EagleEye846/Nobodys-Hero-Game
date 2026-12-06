// THE SHAFT HEAD (the Flint Pits, room 1 of 12): down the miners' path from the East Scarp, a round hollow at the foot of the downs' last break, where
// the old road down to the red country has slid away. All that's left is the miners' way: a round shaft
// sunk in the chalk, a windlass over it, its basket still on the rope. East, the land just stops: the red
// country is laid out far below. Come down into the hollow and `down_the_shaft` plays (the three of you go
// down in the basket); after that the basket at the pit's edge is the way down and back up. A purse by the
// fallen flints. Free of puzzles and monsters.
// (draft, 24 November 2026)
// Tile key (drawn as the High Downs, src/overworld/downsTiles.js: this hollow is still out on the downs):
//   .  old turf   ,  ash drift   :  the chalk track   #  the top of a down   W  a chalk face
//   O  a sarsen stone   R  fallen flints   /  the scarp: the land drops away (solid)

export const FP_SHAFT_HEAD = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_shaft_head',
  // The room's name, for the Room Editor.
  name: "THE SHAFT HEAD",
  // Out on the downs still, drawn as the downs (`tileLook: 'downs'`), under the sky; its title card is the pits'.
  area: 'ashroad',
  titleArea: 'flintpits',
  tileLook: 'downs',
  music: 'flintPits',
  ambience: 'ash_flats',
  weather: { kind: 'ash_thin', flakes: 0.35, haze: 0.3, gusts: 0.9 },
  battleArea: 'ashroad',
  vesWell: true,

  tiles: [
    '##########:::#################',
    '##########:::#################',
    '#######WWW:::WWWWW############',
    '#######WWW.........WWWW#######',
    '#####WW..,,...........,WW#####',
    '####W..,,,.......O......,W////',
    '##WW..,,..................,///',
    'WW.....,,..................,//',
    '##....:......:::...........,//',
    '#.....::::::::::::.........,//',
    '##.....,,,..............,,,///',
    '##R.....,,.........O....,/////',
    '###......,,..........,,.//////',
    '####...........,.......///////',
    '#####////...........//////////',
    '//////////////////////////////',
    '//////////////////////////////',
    '//////////////////////////////',
  ],

// Where the player starts, in tile coordinates.
  playerStart: { x: 11, y: 2 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    // Up the miners' path to the High Downs' last room, the East Scarp.
    { x: 10, y: 0, w: 3, h: 1, to: 'dn_east_scarp', spawn: { x: 11, y: 16 } },
    // Into the basket and down the shaft (after the first time; the first time the scene takes you).
    { x: 16, y: 9, w: 2, h: 1, to: 'fp_knapping_floor', spawn: { x: 7, y: 6 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/). A line right across the hollow
  // below the path, so it can't be walked round.
  cutscenes: [
    { x: 3, y: 5, w: 23, h: 1, scene: 'down_the_shaft' },
  ],

  // Things you can press Z on. `text` names a section of interactions/flintpits.txt.
  textFile: 'interactions/flintpits.txt',
  props: [
    // The windlass over the shaft, the shaft's mouth, and the basket on its rope at the edge.
    { sprite: 'fp_windlass', x: 13, y: 8, text: 'windlass' },
    { sprite: 'fp_shaft_mouth', x: 13, y: 9, flat: true, text: 'shaft_mouth' },
    { sprite: 'fp_basket_up', x: 16, y: 9, walkable: true, text: 'basket' },
    // A purse in the fallen flints, under the face.
    { sprite: 'gold_pouch', x: 3, y: 11, text: 'head_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The last of the downs: turf in tufts, a pick somebody dropped, flakes by the shaft.
    { sprite: 'cl6_tuft', x: 6, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 21, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 9, y: 4, walkable: true, decor: true },
    { sprite: 'fp_antler_pick', x: 19, y: 10, flat: true, walkable: true, text: 'antler_pick' },
    { sprite: 'fp_flake_heap', x: 10, y: 10, flat: true, walkable: true, text: 'flake_heap' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag_tree_b', x: 16, y: 3, decor: true },
    { sprite: 'al_log', x: 2, y: 7, decor: true },
    { sprite: 'dn_harebells', x: 26, y: 7, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 27, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 23, y: 12, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '/': 'scarp_view', O: 'sarsen', R: 'fallen_flints', W: 'downs_face', '#': 'downs_face' },
};
