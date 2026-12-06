// THE EAST DRIFTS (Chapter 6's ending, "Home again", room 1 of 2): the back of Hearth, where the dig
// stops. A trench runs east off the bottom of the tray run into a yard at the end of the town: two
// houses buried to their eaves along the north side, their chimneys smoking out of the drift, washing
// out, a woodpile, a lantern on a post. At the east end the drift comes down in rough steps: a jump up
// onto them, and onto the top, and you can see the whole way back to the mountain.
// After the Cinderwyrm (the_way_home, at the cave mouth) you come down off the drifts here at dawn, all
// three of you, the last of the way on your backsides: home_at_dawn plays where you land (24,9). The
// first green is at the foot of the house wall (cl6_tuft, from dragon_beaten on), and Dibble pops up
// out of the ash to say Mr Sallow has dug through to the common and it's gone green (the first green:
// out past the pot garden). Before the dragon it's only a quiet end of town. Puzzle-free, no monsters.
// (draft, 24 November 2026)
// Tile key (src/overworld/hearthTiles.js, hearth):
//   #  the drift   W  a dug face   e  eaves   a  a house front   w  with a window   8  a shut door
//   .  ash   ,  stubble   b / B  the drift's rough steps and its top

export const HOME_EAST_DRIFTS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'home_east_drifts',
  // The room's name, for the Room Editor.
  name: 'THE EAST DRIFTS',
  area: 'hearth',
  music: 'hearth',
  ambience: 'ash_waste',
  // The air is still this morning, and nothing glows (no sparks in it).
  weather: { kind: 'ash_light', flakes: 0.22, haze: 0.2, gusts: 0.15, embers: 0 },
  vesWell: true,

  tiles: [
    '################################',
    '################################',
    '###eeeeeeeeWWWWeeeeeeeW#########',
    '###aawaa8aaWWWWaawaa8aW###BBBB##',
    '##.....................W##BBBBB#',
    '#.......................#bbBBBB#',
    '#........................bbbBB##',
    'WW........................bbb###',
    'W..............................#',
    '...............................#',
    '..............................##',
    '#............................###',
    '##.......,..................####',
    '###.......................######',
    '#####....................#######',
    '#######..............###########',
    '################################',
    '################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 9 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    // West, along the trench to the bottom of the tray run.
    { x: 0, y: 9, w: 1, h: 2, to: 'hearth_tray_run', spawn: { x: 28, y: 18 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // Where you land, coming down off the drift after the Cinderwyrm (the_way_home sends you here).
    { x: 24, y: 9, w: 1, h: 1, scene: 'home_at_dawn', after: 'dragon_beaten' },
  ],

  // Things you can press Z on. `text` names a section of interactions/home_again.txt.
  textFile: 'interactions/home_again.txt',
  props: [
    // The two houses' chimneys, up out of the drift, smoking straight up.
    { sprite: 'hd_chimney', x: 6, y: 1, text: 'chimney', animation: 'hd_chimney', speed: 0.4 },
    { sprite: 'hd_chimney', x: 18, y: 1, text: 'chimney', animation: 'hd_chimney', speed: 0.46 },
    // Between the houses, a lantern still lit from the night.
    { sprite: 'cl6_lantern_post', x: 13, y: 4, animation: 'cl6_lantern_post', speed: 0.22, text: 'lantern', glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }] },
    // Against the west house: the woodpile.
    { sprite: 'cl6_woodpile', x: 3, y: 5, text: 'woodpile' },
    // A cat on the east house's step, and a tin bath by its wall.
    { sprite: 'cl6_cat_loaf', x: 19, y: 4, decor: true },
    { sprite: 'cl6_tin_bath', x: 21, y: 5, decor: true },
    // Washing out on its posts, across the yard's south side, and a crow at the stubble.
    { sprite: 'cl6_washing', x: 13, y: 12, decor: true },
    { sprite: 'cl6_crow', x: 9, y: 11, animation: 'cl6_crow', speed: 0.5, walkable: true, decor: true },
    { sprite: 'cl6_shovel', x: 4, y: 12, decor: true },
    // The drift's top: the view back east.
    { sprite: 'ar_windpost', x: 28, y: 4, text: 'east_view' },
    // From the Cinderwyrm on: where the three of you came down at dawn, and the first green, at the
    // foot of the west house's wall where the sun comes first.
    { sprite: 'hm_slide_marks', x: 24, y: 9, flat: true, walkable: true, text: 'slide_marks', after: 'dragon_beaten' },
    { sprite: 'cl6_tuft', x: 7, y: 4, flat: true, walkable: true, text: 'first_tuft', after: 'dragon_beaten' },
    { sprite: 'cl6_tuft_b', x: 5, y: 4, flat: true, walkable: true, decor: true, after: 'dragon_beaten' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 3 pieces (all standing, with bodies, along the house wall and the field's north edge); kept clear of the landing, the green, the scene walks and everything already here.
    { sprite: 'cl6_bird_table', x: 11, y: 4, animation: 'cl6_bird_table', speed: 0.35, decor: true },
    { sprite: 'cl6_bench_pots', x: 16, y: 4, decor: true },
    { sprite: 'hd_barrow', x: 26, y: 12, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'drift', W: 'face', e: 'eaves', a: 'house', w: 'house_window', 8: 'house_door', b: 'drift', B: 'drift' },

  // None: a town.
  npcs: [],
};
