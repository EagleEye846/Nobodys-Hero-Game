// THE GOAT'S LARDER (a secret, 23 November 2026): up the goat's own way from the top of the Goat's Crag
// (a step and a cleft west of its hollow, camps_goat_crag 9,1-3). A round pocket in the rock, open to the
// sky, where the goat kept what it took off the older camps below (the knight's, the scholar's and the
// sisters', all years before it: the six never met): a long spoon (the knight's pot has none), a page out
// of a notebook (chewed), one sock, and two oddments of its own (a tassel, one white pebble), and, leaning
// on the rock where nothing that size could have been carried, the knight's lance, with a tag on it in his
// big careful hand: FOR THE NEXT ONE. IT IS VERY HEAVY. SORRY. He left it for whoever came after him, and
// the goat got to it first; the rest is the goat's, and stays.
// (The Knight's Lance, the hero's; a chewed purse.) PUZZLE-FREE, no monsters. Through a slot in the east
// rock, the red glow. The way out: back down the crack (x 7-8, row 11) to the foot of the cleft.
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   ,  burnt stubble
// (draft)

export const SECRET_GOAT_LARDER = {
  // Used to remember things about this room (like what's been taken) and for doors.
  id: 'secret_goat_larder',
  // The room's name, for the Room Editor.
  name: "THE GOAT'S LARDER",
  // Drawn and lit as the Ash Road, with the camps' title card (none shows: you came from the camps).
  area: 'ashroad',
  titleArea: 'camps',
  music: 'lastCamp',
  ambience: 'ash_waste',
  weather: 'ash_warm',
  vesWell: true,
  lamplight: { tint: '56, 28, 20' },

  tiles: [
    '################',
    '######WWWW######',
    '####WW....WW####',
    '###W........W###',
    '##W..........W##',
    '##............W#',
    '##W...........W#',
    '###W.........W##',
    '####WW.....WW###',
    '######W..W######',
    '#######..#######',
    '#######..#######',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 7, y: 9 },

  doors: [
    { x: 7, y: 11, w: 2, h: 1, to: 'camps_goat_crag', spawn: { x: 9, y: 4 } },
  ],

  cutscenes: [],

  textFile: 'interactions/ch6_secrets.txt',
  props: [
    // The goat's bed, and its hoard laid round it.
    { sprite: 'lc_goat_hollow', x: 7, y: 5, flat: true, walkable: true, text: 'larder_hollow' },
    { sprite: 'sx_long_spoon', x: 4, y: 4, flat: true, walkable: true, text: 'larder_spoon' },
    { sprite: 'sx_chewed_page', x: 10, y: 4, flat: true, walkable: true, text: 'larder_page' },
    { sprite: 'sx_one_sock', x: 4, y: 7, flat: true, walkable: true, text: 'larder_sock' },
    { sprite: 'sx_tassel', x: 11, y: 7, flat: true, walkable: true, text: 'larder_tassel' },
    { sprite: 'sx_white_pebble', x: 8, y: 7, flat: true, walkable: true, text: 'larder_pebble' },
    // The lance, leaning on the rock.
    { sprite: 'sx_lance', x: 11, y: 3, text: 'larder_lance', gives: 'knights_lance', taken: { gone: true } },
    { sprite: 'gold_pouch', x: 3, y: 5, text: 'larder_purse', gold: 70, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The red glow through the slot in the east rock, and the floor.
    { sprite: 'lc_glow', x: 13, y: 5, walkable: true, flat: true, glow: [{ dy: 0, pool: 70, strength: 0.4, flicker: 0.12, color: '255, 70, 30' }] },
    { sprite: 'lc_tuft', x: 6, y: 3, walkable: true },
    { sprite: 'lc_scorch', x: 9, y: 8, flat: true, walkable: true },
  ],
  tileTexts: { '#': 'larder_rock', W: 'larder_rock' },

  // None.
  npcs: [],
};
