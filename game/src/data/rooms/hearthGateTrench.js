// THE GATE TRENCH: the inside of Hearth's gate (Chapter 6, area 2: the buried town). The folk dug
// it through to let you in, and it's fresh: a crooked trench a little wider than a barrow, its
// walls cut in shelves by the spades, the black band of the fire in them at head height. Where it
// widens out at the far end the town's shovels stand in the drift like a fence, every handle with
// a name burnt in, and the town's board says HEARTH and how many folk, the number rubbed out and
// chalked again smaller every time. Tamp, the old mole who digs the gate, and his nephew Delve.
// Arriving plays hearth_welcome (once). A spoil heap you can jump up, with a purse on top.
// PUZZLE-FREE, no monsters (a town). (draft, 22 November 2026)
// Tile key (src/overworld/hearthTiles.js, hearth; floors as ashTiles.js):
//   #  the drift   W  a dug face   X  swept cobbles   .  ash   ,  stubble   b / B  spoil heap step and top

export const HEARTH_GATE_TRENCH = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'hearth_gate_trench',
  // The room's name, for the Room Editor.
  name: 'THE GATE TRENCH',
  // The region it's in (src/data/areas.js): the title card, the look.
  area: 'hearth',
  // "Sweep the Step" (src/data/music/hearthTheme.js), Hearth's own song, and the waste's wind over the top.
  music: 'hearth',
  ambience: 'ash_waste',
  weather: 'ash_light',
  vesWell: true,

  tiles: [
    '################################',
    '################################',
    '################WW##############',
    '############WWWWWWWWWWWWW#######',
    '#########WWWWWWWBBWWWWWWWWWWW###',
    '######WWWWWW....bBB......WWWWWWW',
    'WWWWWWWWW............,.......WWW',
    'WWWWWW.....XX......XXXXXX.......',
    '...........XXXXXXXXXXXXXXXXXXXXX',
    '........XXXXXXXXXXXXXXXXXXXXXXXX',
    '###.......XXX.....XXXX.........#',
    '########.......####.........####',
    '################################',
    '################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 8 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    // Back out through the gate onto the road (in front of the arch).
    { x: 0, y: 8, w: 1, h: 2, to: 'ash_town_gate', spawn: { x: 30, y: 10 } },
    { x: 31, y: 7, w: 1, h: 3, to: 'hearth_swept_street', spawn: { x: 1, y: 8 } },
  ],

  // The welcome, just inside: Tamp comes down from the board to meet you (nobody crosses the barrow).
  cutscenes: [
    // (27 Nov 2026) banter_straight_up is now an optional look: Z on the chimney (20,12), below.
    { x: 3, y: 7, w: 1, h: 4, scene: 'hearth_welcome' },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    // The town's shovels, stuck up in the drift by the trench wall.
    { sprite: 'hd_shovel_rack', x: 9, y: 6, text: 'gate_shovels' },
    // HEARTH, and the number of folk.
    // (draft, 4 Dec 2026) After the green comes back, the number is written bigger (gate_board_bigger).
    { sprite: 'hd_pop_board', x: 22, y: 6, text: 'gate_board', until: ['the_first_green', 'the_first_green_kite'] },
    { sprite: 'hd_pop_board', x: 22, y: 6, text: 'gate_board_bigger', after: ['the_first_green', 'the_first_green_kite'] },
    { sprite: 'hd_barrow', x: 14, y: 10, text: 'gate_barrow' },
    { sprite: 'hd_broom_lean', x: 28, y: 7, text: 'gate_broom' },
    // Delve, still widening the tunnel by the gate; Tamp by the board once he's let you in.
    { sprite: 'hd_delve', x: 6, y: 7, npc: 'hearth_delve', animation: 'hd_delve', speed: 0.32 },
    { sprite: 'hd_tamp', x: 24, y: 9, npc: 'hearth_tamp', animation: 'hd_tamp', speed: 0.5, after: 'hearth_welcome' },
    // The spoil heap: a step and its top, and something somebody dropped up there.
    { sprite: 'gold_pouch', x: 17, y: 4, text: 'gate_pouch', gold: 80, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // What shows above the drift of the houses either side: roofs, and a chimney still going.
    { sprite: 'ar_buried_roof', x: 4, y: 3, text: 'hearth_roof' },
    { sprite: 'ar_buried_roof', x: 26, y: 3, text: 'hearth_roof' },
    // (draft, 27 Nov 2026) Optional, after the welcome: Z on the chimney plays banter_straight_up (Bramble leans
    // over it to prove the smoke goes straight up; it does, into his face). This copy comes first, so it takes
    // the press while it's there; then it's the plain chimney below.
    { sprite: 'hd_chimney', x: 20, y: 12, text: 'hearth_chimney', animation: 'hd_chimney', speed: 0.4, notice: true, playScene: 'banter_straight_up', after: 'hearth_welcome', until: 'banter_straight_up' },
    { sprite: 'hd_chimney', x: 20, y: 12, text: 'hearth_chimney', animation: 'hd_chimney', speed: 0.4 },
    { sprite: 'al_bucket', x: 11, y: 10, text: 'gate_bucket' },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'hd_pots_a', x: 6, y: 9, decor: true },
    { sprite: 'cl6_shovel', x: 27, y: 10, decor: true },
    { sprite: 'cl6_chalk', x: 18, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'hd_pots_a', x: 6, y: 9, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // lived-in: a lantern on its post by the way in, a bench of pots against the dug face, the winter wood
    // stacked by the south face, a handcart left by the steps.
    { sprite: 'cl6_lantern_post', x: 12, y: 5, animation: 'cl6_lantern_post', speed: 0.22, glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }], decor: true },
    { sprite: 'cl6_bench_pots', x: 25, y: 6, text: 'cl6_bench_pots' },
    { sprite: 'cl6_woodpile', x: 8, y: 11, text: 'cl6_woodpile' },
    { sprite: 'cl6_handcart', x: 24, y: 11, decor: true },
    { sprite: 'hd_pot_seedling', x: 13, y: 5, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'hearth_drift', W: 'hearth_face', e: 'hearth_eaves', a: 'hearth_wall', w: 'hearth_window', 8: 'hearth_door_shut' },

  // None: a town.
  npcs: [],
};
