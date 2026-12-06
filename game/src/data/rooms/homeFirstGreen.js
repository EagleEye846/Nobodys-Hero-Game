// THE FIRST GREEN (Chapter 6's ending, "Home again", room 2 of 2): the old common, out past the pot
// garden, where the wind off the drifts has worn the ash thin. Mr Sallow dug through to it the morning
// after the Cinderwyrm (the way in from the pot garden opens from dragon_beaten on), and all across it,
// through the grey, the grass is coming up. The landmark: the old tree on the common, burnt black and
// split, still standing, with new leaves on its lowest branch. Round it: an old field wall, a burnt
// fence, a cart wheel in the ash, a stump with a shoot, Sallow's barrow.
// The chapter's last scene plays as you come in (the strip at x 3): the_first_green, or, if Midge has
// had the kite back (kite_comes_home), the_first_green_kite, where she flies Highflyer over the green.
// Both end at dusk with the far fireworks and the end of the chapter (src/data/scenes/theFirstGreen.js).
// If the kite only comes home after that, kite_over_the_green plays here the next time you come in.
// Puzzle-free, no monsters. (draft, 24 November 2026)
// Scene walks keep to x 1-12, rows 7-10; Sallow stands at (14,11), Midge sits at (20,12), the kite flies
// up over the wall at (19,4): props keep clear of all of it.
// Tile key (src/overworld/hearthTiles.js, hearth):
//   #  the drift   W  a cut bank   .  ash worn thin   ,  stubble

export const HOME_FIRST_GREEN = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'home_first_green',
  // The room's name, for the Room Editor.
  name: 'THE FIRST GREEN',
  area: 'hearth',
  music: 'hearth',
  ambience: 'ash_waste',
  // Hardly any ash coming down now, and no sparks in it.
  weather: { kind: 'ash_light', flakes: 0.1, haze: 0.12, gusts: 0.2, embers: 0 },
  vesWell: true,
  // A little more light out here than down in the trenches: the smoke is thinner over the common.
  lamplight: { shade: 0.22, tint: '48, 40, 24' },

  tiles: [
    '###########....#####################',
    '##########W....W####################',
    '#####WWWWW......WWWWW#####WWWW######',
    '####W...............WWWWWW....WW####',
    '###W..........................,..W##',
    '##W................................#',
    '#W.................................#',
    'W..................................#',
    '...................................#',
    '.........,.........................#',
    'W..................................#',
    '#.................................##',
    '#.......,.........................##',
    '##...............................###',
    '##..............................####',
    '###..........................,..####',
    '####..........................######',
    '#####......................#########',
    '#######.........,......#############',
    '##########.........#################',
    '####################################',
    '####################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 8 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    // West, back through Sallow's new cut into the pot garden.
    { x: 0, y: 8, w: 1, h: 2, to: 'hearth_pot_garden', spawn: { x: 26, y: 8 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // The chapter's last scene, with the kite if Midge has it back, or without.
    { x: 3, y: 5, w: 1, h: 11, scene: 'the_first_green_kite', after: 'kite_comes_home', until: 'the_first_green' },
    { x: 3, y: 5, w: 1, h: 11, scene: 'the_first_green', until: ['kite_comes_home', 'the_first_green_kite'] },
    // The kite came home only after the chapter had ended: Midge flies it now.
    { x: 3, y: 5, w: 1, h: 11, scene: 'kite_over_the_green', afterAll: ['the_first_green', 'kite_comes_home'] },
    // (draft, 5 Dec 2026) Chapter 7: after the ending, step up into the notch at the top of the common, the way the
    // fireworks went up, and Ves asks if you're going (src/data/scenes/towardTheFireworks.js; "Not yet" steps back).
    // (6 Dec) The notch is now a cut through the drift going off the top edge, so it reads as the way out.
  ],

  // Things you can press Z on. `text` names a section of interactions/home_again.txt.
  textFile: 'interactions/home_again.txt',
  props: [
    // The old tree on the common, with its new leaves.
    { sprite: 'hm_sprig_tree', x: 22, y: 8, text: 'sprig_tree', animation: 'hm_sprig_tree', speed: 0.5 },
    // The first green: spreads of new grass through the thinned ash, and tufts between them.
    { sprite: 'hm_sward', x: 10, y: 6, flat: true, walkable: true, text: 'sward' },
    { sprite: 'hm_sward', x: 16, y: 15, flat: true, walkable: true, decor: true },
    { sprite: 'hm_sward', x: 28, y: 13, flat: true, walkable: true, text: 'sward' },
    { sprite: 'hm_sward', x: 29, y: 6, flat: true, walkable: true, decor: true },
    { sprite: 'hm_sward_b', x: 6, y: 13, flat: true, walkable: true, decor: true },
    { sprite: 'hm_sward_b', x: 21, y: 17, flat: true, walkable: true, text: 'sward' },
    { sprite: 'hm_sward_b', x: 16, y: 4, flat: true, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 25, y: 16, flat: true, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 10, y: 17, flat: true, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 5, y: 11, flat: true, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 18, y: 10, flat: true, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 32, y: 10, flat: true, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 13, y: 18, flat: true, walkable: true, decor: true },
    // Flowers already, round the foot of the tree.
    { sprite: 'aw_flowers_white', x: 20, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'aw_flowers_blue', x: 25, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 25, y: 11, decor: true },
    // The old common's bones: a field wall's end, a burnt fence, a cart wheel, a stump with a shoot.
    { sprite: 'al_wall_end', x: 31, y: 15, text: 'old_wall' },
    { sprite: 'al_fence_bit', x: 5, y: 16, text: 'old_fence' },
    { sprite: 'cl6_wheel_drift', x: 28, y: 4, text: 'cart_wheel' },
    { sprite: 'cl6_stump_shoot', x: 7, y: 4, text: 'stump_shoot' },
    // Mr Sallow's barrow and his can, where he left them.
    { sprite: 'hd_barrow', x: 11, y: 13, text: 'barrow' },
    { sprite: 'al_bucket', x: 13, y: 13, decor: true },
    // A crow, come for the worms that have come for the green.
    { sprite: 'cl6_crow', x: 30, y: 17, animation: 'cl6_crow', speed: 0.5, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 1 pieces (all standing, with bodies, along the house wall and the field's north edge); kept clear of the landing, the green, the scene walks and everything already here.
    { sprite: 'cl6_bird_table', x: 17, y: 3, animation: 'cl6_bird_table', speed: 0.35, decor: true },
    // (end of the life pass)
    // (draft, 6 Dec 2026) The way out north: drifted shut until the chapter's ending, then open, with the first
    // pink petals blowing in through the cut from the valley the fireworks went up over.
    { sprite: 'prl_ash_drift', x: 11, y: 1, until: ['the_first_green', 'the_first_green_kite'], text: 'north_drift' },
    { sprite: 'prl_ash_drift_b', x: 13, y: 1, until: ['the_first_green', 'the_first_green_kite'], text: 'north_drift' },
    { sprite: 'prl_petal', x: 12, y: 0, flat: true, walkable: true, decor: true, after: ['the_first_green', 'the_first_green_kite'] },
    { sprite: 'prl_petal', x: 13, y: 2, flat: true, walkable: true, decor: true, after: ['the_first_green', 'the_first_green_kite'] },
    { sprite: 'prl_petal', x: 11, y: 4, flat: true, walkable: true, decor: true, after: ['the_first_green', 'the_first_green_kite'] },
    { sprite: 'prl_petal', x: 14, y: 6, flat: true, walkable: true, decor: true, after: ['the_first_green', 'the_first_green_kite'] },
  ],
  tileTexts: { '#': 'green_drift', W: 'green_face' },

  // None: a quiet place.
  npcs: [],
};
