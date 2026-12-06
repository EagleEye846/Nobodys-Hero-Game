// THE CAVE-IN: the line was cut here by a fall of rock that a shift was lucky
// to be out of. A one-tile passage (x 13 to 19, row 8, the rails down the
// middle) runs from the west cavern into the east one, and as you go into it
// the roof grumbles (diggings_quake).
//
// (draft, 23 Nov puzzle pass) This was a twenty-push cart-and-rock puzzle, the
// fourth cart room of five, right before the Lift's cart finale. It's a set
// piece now, of a different kind. Half the roof came down across the east
// cavern in one heap (boulders and black rock, x 22 to 28, wall to wall), and
// the line runs straight into the foot of it and stops. But the fall cracked
// the floor too, and the old workings underneath breathe up through the crack
// where the rails go under (22,8, in a little bay in the foot of the heap):
// warm air, steady, with grit dancing in it (an updraft, `gusts`, see
// src/overworld/windGeyser.js). Step into it and it throws you up and over the
// fall to the far side (28,8), Ves with you on her umbrella, hand in hand
// (over_the_fall: she has a word about it). On the far side a second crack
// (30,11) breathes the same way, for the way back.
// The thrill is the roof that just spoke, and floating up under it anyway.
// (The old cart puzzle is backed up in notes/overnight-backup-2026-11-22/ch4-puzzle-pass/.)

// Tile key (see src/overworld/deepTiles.js for how the Diggings draws them):
//   #  dark rock overhead (solid)   W  rock face with ore seams (solid)
//   h  timber-framed wall (solid)   O  ore rock (solid)   I  timber post (solid, standing)
//   .  packed dirt floor
//   J  snapped timber (solid, standing)

import { DIGGINGS_DRESSING } from '../diggingsDressing.js';

export const DIGGINGS_CAVE_IN = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'diggings_cave_in',
  // The room's name, for the Room Editor.
  name: 'THE CAVE-IN',
  // The region it's in (see src/data/areas.js): names the title card you see
  // on arriving from another region, and picks the battle background.
  area: 'diggings',
  // "Down the Line" (diggingsTheme.js).
  music: 'diggings',
  // The sounds of the place, under the song (see AMBIENCES in src/audio/music.js).
  ambience: 'mine',
  // How it rings (a narrow drift: ECHOES in src/audio/music.js).
  echo: 'tunnel',
  // Darker the further down you go.
  lamplight: { shade: 0.55 },

  tiles: [
    '######################################',
    '#WWWWWW##WWW##########################',
    '#.qqq..WW...W#######WWWW##WWWWWW######',
    '#.qI.........#######qqq#WW#....q######',
    '#..........J.#######..q###J....q######',
    '#q....O......#######..q####Oq...######',
    '#q..........O#######.qO#####q...######',
    'W...........OWWWWWWW..W#####q...WWWWWW',
    '.......................O###O..........',
    '............O#######..O#####.J..#.####',
    '#...........O#######.q.#####Oq..#.####',
    '#...........O#######..qJ###Wq.qq######',
    '#q...........#######..O####.q.qq######',
    '#........O...#######..q####Oq..q######',
    '#............##########O###q....######',
    '###...###..I.#########################',
    '######################################',
    '######################################',
  ],

  // The track, laid over the floor (see the mine-cart notes in the builders' guide).
  // (draft) It runs into the foot of the fall and stops; past the heap, the old line
  // goes on east into the tunnel and the siding, with nothing on it any more.
  rails: [
    '......................................',
    '......................................',
    '......................................',
    '......................................',
    '......................................',
    '......................................',
    '......................................',
    '......................................',
    '..╶───────────────────╴.....╶────┐....',
    '.................................│....',
    '.................................╵....',
    '......................................',
    '......................................',
    '......................................',
    '......................................',
    '......................................',
    '......................................',
    '......................................',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 8 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'diggings_flooded_drift', spawn: { x: 38, y: 13 } },
    { x: 37, y: 8, w: 1, h: 1, to: 'diggings_lift', spawn: { x: 1, y: 9 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    { x: 13, y: 8, w: 1, h: 1, scene: 'diggings_quake' },
    // (draft) Set down on the far side of the fall by the draught: Ves has a word
    // (over_the_fall). Not for a save already down at the lake that comes back this way.
    { x: 28, y: 7, w: 1, h: 3, scene: 'over_the_fall', until: 'diggings_lift_down' },
  ],

  // (draft) The crack at the foot of the fall, where the line goes under: the old
  // workings breathe up through it. Step in and it throws you up over the heap
  // to the other side; the far side has one too, for the way back.
  gusts: [
    { x: 22, y: 8, to: { x: 28, y: 8 } },
    { x: 30, y: 11, to: { x: 21, y: 11 } },
  ],
  // Z facing a crack (you can't stand on one to look: it takes you), or the fall.
  looks: [
    { x: 22, y: 8, text: 'cave_draught' },
    { x: 30, y: 11, text: 'cave_draught' },
    { x: 22, y: 7, text: 'cave_fall' },
    { x: 22, y: 9, text: 'cave_fall' },
  ],

  // Things you can press Z on. `text` names a section of this room's text file.
  // The cart the fall threw off the line, signs, a hard hat and purses.
  textFile: 'interactions/diggings.txt',
  props: [
    ...(DIGGINGS_DRESSING.diggings_cave_in ?? []),
    // A save point near the way in (added so the mines have more of them).
    { sprite: 'savepoint', x: 2, y: 11, save: true },
    // (draft) The stranded cart, knocked off the end of the line by the fall, its nose in the rubble.
    { sprite: 'mine_cart', x: 21, y: 7, text: 'cave_cart' },
    { sprite: 'sign', x: 2, y: 6, text: 'cave_sign' },
    { sprite: 'warning_sign', x: 11, y: 7, text: 'cave_warning' },
    { sprite: 'toolbox', x: 21, y: 5, text: 'd_toolbox' },
    { sprite: 'moles_hard_hat', x: 21, y: 3, text: 'cave_hat' },
    { sprite: 'broken_ladder', x: 31, y: 14, text: 'd_ladder' },
    { sprite: 'mine_cart', x: 28, y: 13, text: 'd_wreck' },
    { sprite: 'spoil_heap', x: 7, y: 14, text: 'd_spoil' },
    { sprite: 'mine_lamp_hung', x: 4, y: 2, text: 'd_lamp', animation: 'mine_lamp_hung', speed: 0.35 },
    { sprite: 'mine_lamp', x: 10, y: 4, text: 'd_lamp', animation: 'mine_lamp', speed: 0.35 },
    { sprite: 'mine_lamp_hung', x: 22, y: 3, text: 'd_lamp', animation: 'mine_lamp_hung', speed: 0.35 },
    { sprite: 'mine_lamp', x: 29, y: 12, text: 'd_lamp', animation: 'mine_lamp', speed: 0.35 },
    { sprite: 'mine_lamp', x: 35, y: 7, text: 'd_lamp', animation: 'mine_lamp', speed: 0.35 },
    { sprite: 'gold_pouch', x: 5, y: 14, text: 'cave_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'gold_pouch', x: 31, y: 3, text: 'cave_pouch_east', gold: 100, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // Set dressing: shoring timbers on the walls, and loose stones, spilled
    // ore and a drip or two on the floor (walkable: in nobody's way).
    { sprite: 'wall_shoring', x: 2, y: 1, text: 'd_post' },
    { sprite: 'tiny_tools', x: 9, y: 1, text: 'd_tiny_tools' },
    { sprite: 'wall_shoring', x: 24, y: 2, text: 'd_post' },
    { sprite: 'wall_shoring', x: 30, y: 2, text: 'd_post' },
    { sprite: 'ore_crumbs', x: 4, y: 3, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 8, y: 3, walkable: true, flat: true },
    { sprite: 'drip_puddle', x: 30, y: 3, walkable: true, flat: true, animation: 'drip_puddle', speed: 0.3 },
    { sprite: 'floor_pebbles', x: 12, y: 4, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 4, y: 6, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 7, y: 6, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 28, y: 6, walkable: true, flat: true },
    { sprite: 'drip_puddle', x: 10, y: 7, walkable: true, flat: true, animation: 'drip_puddle', speed: 0.3 },
    { sprite: 'floor_pebbles', x: 21, y: 9, walkable: true, flat: true },
    { sprite: 'floor_pebbles', x: 8, y: 11, walkable: true, flat: true },
    { sprite: 'ore_crumbs', x: 11, y: 13, walkable: true, flat: true },
    // (draft, 26 Nov 2026) The bolder life pass (src/data/art/ch4Life.js, c4_*): crates under a tarpaulin.
    // Standing pieces keep to the edges, off the doors, spawns, scene walks, monster beats, puzzle lanes and
    // the walk-through's route (proved with tools/collide.html?mode=verify); the flat ones are walked over.
    { sprite: 'c4_tarp_pile', x: 8, y: 13, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'd_rock', O: 'd_ore', I: 'd_post', J: 'd_snapped', W: 'd_face' },

  // A drillbug in the west cavern (row 3, x 4 to 10), clear of the passage and the
  // quake scene (it has no walking in it). East of the fall (draft, 23 Nov):
  // AMBUSH: a slagling gone cold and still in the south of the far side (30,14), passing
  // for a lump of slag, till you come within two tiles (now and then a crack in it glows:
  // `look: 'slag_lump'`, src/overworld/hideouts.js). Six rows below where the draught
  // sets you down (row 8), three below the crack for the way back.
  npcs: [
    { enemy: 'drillbug', x: 6, y: 3, patrol: [4, 10] },
    { enemy: 'slagling', x: 30, y: 14, patrol: [30, 30], behaviour: 'disguise', look: 'slag_lump', reach: 2 },
    // A magpie mole in the east cavern's north-east (row 5, x 28 to 31), three rows
    // above where the draught sets you down.
    { enemy: 'magpiemole', x: 29, y: 5, patrol: [28, 31] },
  ],
};
