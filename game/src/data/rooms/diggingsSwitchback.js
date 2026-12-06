// THE SWITCHBACK: the line zig-zags down the hillside of the workings in
// three levels.
//
// (draft, 23 Nov puzzle pass) No puzzle here any more. The Cart Yard has just
// taught you carts and the Old Seam next door twists them, so this is the
// breather between: a fight or three on the open hillside, a save, a tea break
// somebody left, and, for fun, the whole zig-zag in one go. The line has no
// points now, one long track from the top level to the bottom: climb into the
// cart at the top (Z) and it takes you east along the top, down the east side,
// back west along the middle, down again and out along the bottom, picking up
// speed on every drop (the `ride` beats below). Or just walk down: the floor is
// open all the way to the east door. Ride it back up from the bottom if you
// like; the stump by the start puts the cart back at the top.
// Track: top level row 3 (stub at x 2) east to the corner at 25,3; the east side
// col 25 down to 25,8; the middle level row 8 west to the corner at 10,8; col 10
// down to 10,14; the bottom level row 14 east to the buffer at 31,14.
// (The old sprung-points puzzle is backed up in
// notes/overnight-backup-2026-11-22/ch4-puzzle-pass/.)

// Tile key (see src/overworld/deepTiles.js for how the Diggings draws them):
//   #  dark rock overhead (solid)   W  rock face with ore seams (solid)
//   h  timber-framed wall (solid)   O  ore rock (solid)   I  timber post (solid, standing)
//   .  packed dirt floor

import { DIGGINGS_DRESSING } from '../diggingsDressing.js';

export const DIGGINGS_SWITCHBACK = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'diggings_switchback',
  // The room's name, for the Room Editor.
  name: 'THE SWITCHBACK',
  // The region it's in (see src/data/areas.js): names the title card you see
  // on arriving from another region, and picks the battle background.
  area: 'diggings',
  // "Down the Line" (diggingsTheme.js).
  music: 'diggings',
  // The sounds of the place, under the song (see AMBIENCES in src/audio/music.js).
  ambience: 'mine',
  // How it rings (a cave: ECHOES in src/audio/music.js).
  echo: 'cave',

  tiles: [
    '########################################',
    '#WWWWWWWWWWWW##WWWWWWWW###WWWWWW########',
    'W........q...WW........WWW......W#######',
    '................................q#######',
    '.................................#######',
    '#..........................qO....#######',
    '#q...I......qqOO..I.......qqqq...#######',
    '#q..........qq...................#######',
    '#...............................########',
    '#...............................########',
    '#q..............................########',
    '#qq.qq........................I..#######',
    '#qqqqqO.............I.OOq.....q..WWWWWWW',
    '#qqq..............q.....q..........qqq..',
    '##.................................qq...',
    '##..##..qqqq###....##........##..#######',
    '########################################',
    '########################################',
  ],

  // The track, laid over the floor (see the mine-cart notes in the builders' guide).
  rails: [
    '........................................',
    '........................................',
    '........................................',
    '..╶──────────────────────┐..............',
    '.........................│..............',
    '.........................│..............',
    '.........................│..............',
    '.........................│..............',
    '..........┌──────────────┘..............',
    '..........│.............................',
    '..........│.............................',
    '..........│.............................',
    '..........│.............................',
    '..........│.............................',
    '..........└────────────────────╴........',
    '........................................',
    '........................................',
    '........................................',
  ],

  // (draft) The ride down, dressed up (see `ride` at the top of src/overworld/carts.js):
  // it picks up speed on each drop, the camera looks ahead round the corners, and the
  // bottom corner jolts. The beats only fire going DOWN the hill; the ride back up is plain.
  ride: {
    beats: [
      { at: [6, 3], dir: 'R', cruise: 120 },
      { at: [22, 3], dir: 'R', bias: [24, 20] },
      { at: [25, 4], dir: 'D', cruise: 165, sfx: 'whoosh', shake: [1, 0.25], sparks: 4 },
      { at: [24, 8], dir: 'L', cruise: 140, sfx: ['creak', 'whoosh'], shake: [2, 0.3], sparks: 6, bias: [-30, 16] },
      { at: [10, 9], dir: 'D', cruise: 175, sfx: 'whoosh', sparks: 4, bias: [0, 30] },
      { at: [11, 14], dir: 'R', cruise: 150, sfx: ['thud', 'whoosh'], shake: [3, 0.4], sparks: 8, dust: 5, bias: [34, 0] },
      { at: [27, 14], dir: 'R', cruise: 90, sfx: 'creak', bias: null },
    ],
  },


  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 8 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 3, w: 1, h: 2, to: 'diggings_cart_yard', spawn: { x: 34, y: 8 } },
    { x: 39, y: 13, w: 1, h: 2, to: 'diggings_old_seam', spawn: { x: 1, y: 8 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of this room's text file.
  // The cart (a ride for fun, top to bottom), a stump that puts it back at the top, signs,
  // wrecked carts, tools, and a purse at the west end of the middle level.
  // (draft, 23 Nov) The two levers, the plate at the bottom and the gate across the way east
  // are gone: nothing here is locked.
  textFile: 'interactions/diggings.txt',
  props: [
    ...(DIGGINGS_DRESSING.diggings_switchback ?? []),
    // A save point near the way in (added so the mines have more of them).
    { sprite: 'savepoint', x: 2, y: 7, save: true },
    { sprite: 'mine_cart', x: 3, y: 3, cart: 'a', dir: 'R', text: 'cart_stuck' },
    { sprite: 'rock_stump', x: 5, y: 4, text: 'cart_stump', rockReset: true },
    { sprite: 'sign', x: 3, y: 5, text: 'sb_sign' },
    { sprite: 'sign', x: 28, y: 12, text: 'sb_board' },
    { sprite: 'warning_sign', x: 24, y: 9, text: 'sb_warning' },
    { sprite: 'mine_cart', x: 17, y: 10, text: 'd_wreck' },
    { sprite: 'mine_cart', x: 4, y: 11, text: 'd_wreck' },
    { sprite: 'spoil_heap', x: 14, y: 12, text: 'd_spoil' },
    { sprite: 'ore_sacks', x: 31, y: 3, text: 'd_sacks' },
    { sprite: 'toolbox', x: 21, y: 5, text: 'd_toolbox' },
    { sprite: 'moles_hard_hat', x: 12, y: 2, text: 'd_hat' },
    { sprite: 'mine_lamp_hung', x: 6, y: 2, text: 'd_lamp', animation: 'mine_lamp_hung', speed: 0.35 },
    { sprite: 'mine_lamp_hung', x: 16, y: 2, text: 'd_lamp', animation: 'mine_lamp_hung', speed: 0.35 },
    { sprite: 'mine_lamp_hung', x: 29, y: 2, text: 'd_lamp', animation: 'mine_lamp_hung', speed: 0.35 },
    { sprite: 'mine_lamp', x: 17, y: 7, text: 'd_lamp', animation: 'mine_lamp', speed: 0.35 },
    { sprite: 'mine_lamp', x: 5, y: 14, text: 'd_lamp', animation: 'mine_lamp', speed: 0.35 },
    { sprite: 'mine_lamp', x: 26, y: 15, text: 'd_lamp', animation: 'mine_lamp', speed: 0.35 },
    { sprite: 'gold_pouch', x: 2, y: 9, text: 'sb_pouch', gold: 95, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // Set dressing: shoring timbers on the walls, and loose stones, spilled
    // ore and a drip or two on the floor (walkable: in nobody's way).
    { sprite: 'wall_shoring', x: 5, y: 1, text: 'd_post' },
    { sprite: 'tiny_tools', x: 10, y: 1, text: 'd_tiny_tools' },
    { sprite: 'wall_shoring', x: 15, y: 1, text: 'd_post' },
    { sprite: 'wall_shoring', x: 24, y: 1, text: 'd_post' },
    { sprite: 'tiny_door', x: 31, y: 1, text: 'd_tiny_door' },
    { sprite: 'drip_puddle', x: 10, y: 2, walkable: true, flat: true, animation: 'drip_puddle', speed: 0.3 },
    { sprite: 'drip_puddle', x: 13, y: 4, walkable: true, flat: true, animation: 'drip_puddle', speed: 0.3 },
    { sprite: 'floor_pebbles', x: 18, y: 5, walkable: true, flat: true },
    { sprite: 'ore_crumbs', x: 23, y: 6, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 31, y: 6, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 10, y: 7, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 7, y: 9, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 22, y: 9, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 29, y: 9, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 3, y: 11, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 12, y: 11, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 31, y: 12, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 17, y: 13, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 7, y: 14, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 2, y: 15, walkable: true, flat: true },
    { sprite: 'ore_crumbs', x: 24, y: 15, walkable: true, flat: true },
    // A tea break left mid-pasty, and spare pit props stacked for the next bit of roof.
    { sprite: 'lunch_crate', x: 20, y: 9, text: 'd_lunch' },
    { sprite: 'col_token', x: 2, y: 13, walkable: true, flat: true, gives: 'tally_lamp', taken: { gone: true } },
    // (draft, 26 Nov 2026) The bolder life pass (src/data/art/ch4Life.js, c4_*): a rockfall and an ore bin.
    // Standing pieces keep to the edges, off the doors, spawns, scene walks, monster beats, puzzle lanes and
    // the walk-through's route (proved with tools/collide.html?mode=verify); the flat ones are walked over.
    { sprite: 'c4_rockfall', x: 28, y: 11, decor: true },
    { sprite: 'c4_ore_bin', x: 6, y: 14, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'd_rock', O: 'd_ore', I: 'd_post', W: 'd_face' },

  // A drillbug pottering between the second and third level (row 11, x 13 to 24) and a
  // slagling on the top level's flat (row 5, x 12 to 20). Neither crosses a rail
  // (the vertical track is at columns 8, 10 and 25).
  npcs: [
    { enemy: 'drillbug', x: 16, y: 11, patrol: [13, 24] },
    { enemy: 'slagling', x: 17, y: 5, patrol: [12, 20] },
    // A magpie mole on the open floor east of the line (row 7, x 28 to 32): the track's last
    // column is x 26, and nothing here is a sprung junction.
    { enemy: 'magpiemole', x: 30, y: 7, patrol: [28, 32] },
  ],
};
