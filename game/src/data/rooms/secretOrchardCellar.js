// THE CIDER CELLAR (a secret, 23 November 2026): under the Black Orchard's press house. The house above
// burnt to its footings a hundred years ago, and the ash slid into the stair-head and sealed it, so
// down here it's still the autumn it was. A long low vault: barrels racked along the north wall, the
// great screw press in the east end, the harvest barrel still full and never tapped, the tally of the
// last harvest chalked on a slate, a bay of pruning tools by the steps with the billhook on its peg
// (the Orchard Billhook, Bramble's), a purse on the bay's bench. PUZZLE-FREE, no monsters.
// The way in: Bramble digs out the soft ash in the orchard's stair-head (ash_orchard 5,15), once
// Dibble has shown him how (dig_lesson in Hearth): a find for the walk back down the road.
// The way out: back up the steps (x 3-4, row 0), into the orchard at the stair-head.
// Tile key (src/overworld/hearthTiles.js, hearth, indoors):
//   #  the dark under the vault   h  a wall, limewashed brick gone grey   o  old boards
// (draft)

// The grey daylight coming down the steps behind you, and the dim of the far end.
const STAIR_LIGHT = [{ dy: 4, pool: 46, strength: 0.42, flicker: 0.04, color: '196, 200, 204' }];
const VAULT_DIM = [{ dy: 0, pool: 60, strength: 0.2, flicker: 0.04, color: '200, 170, 120' }];

export const SECRET_ORCHARD_CELLAR = {
  // Used to remember things about this room (like what's been taken) and for doors.
  id: 'secret_orchard_cellar',
  // The room's name, for the Room Editor.
  name: 'THE CIDER CELLAR',
  // Drawn as a Hearth cellar (its indoor walls and boards), with the Ash Road's title card (no card
  // shows: you came from the Ash Road).
  area: 'hearth',
  titleArea: 'ashroad',
  // The Ash Road's song carries on down the steps, under the quiet of a cellar.
  music: 'ash',
  ambience: 'mine_quiet',
  vesWell: true,
  indoors: true,

  tiles: [
    '###oo#####################',
    '##hoohhhhhhhhhhhhhhhhhh###',
    '#hhoohhhhhhhhhhhhhhhhhhhh#',
    '#hooooooooooooooooooooooh#',
    '#oooooooooooooooooooooooo#',
    '#oooooooooooooooooooooooo#',
    '#oooooooooooooooooooooooo#',
    '#ooooooooooooooooooooooh##',
    '##ooooooooooooooooooohh###',
    '###ooooooo#########hh#####',
    '###ooooooo################',
    '##########################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 3, y: 2 },

  doors: [
    { x: 3, y: 0, w: 2, h: 1, to: 'ash_orchard', spawn: { x: 5, y: 14 } },
  ],

  cutscenes: [],

  textFile: 'interactions/ch6_secrets.txt',
  props: [
    // The daylight down the steps.
    { sprite: 'hd_swept_drift', x: 2, y: 3, walkable: true, flat: true, decor: true, glow: STAIR_LIGHT },
    // The barrels, racked along the north wall.
    { sprite: 'sx_barrel_rack', x: 6, y: 3, text: 'cellar_barrels' },
    { sprite: 'sx_barrel_rack', x: 10, y: 3, text: 'cellar_barrels' },
    { sprite: 'sx_tally_slate', x: 14, y: 3, text: 'cellar_tally' },
    { sprite: 'sx_barrel_rack', x: 17, y: 3, text: 'cellar_barrels' },
    // The press, in the east end.
    { sprite: 'sx_cider_press', x: 21, y: 5, text: 'cellar_press', glow: VAULT_DIM },
    // The harvest barrel, standing on its own.
    { sprite: 'sx_harvest_barrel', x: 18, y: 7, text: 'cellar_harvest_barrel' },
    // The apples, on their racks by the west wall.
    { sprite: 'hd_apple_rack', x: 1, y: 6, text: 'cellar_apples' },
    // The tool bay by the steps: the pruning rack, and the bench.
    { sprite: 'sx_hook_rack', x: 4, y: 9, text: 'cellar_hooks', gives: 'orchard_billhook', taken: { sprite: 'sx_hook_rack_bare', text: 'cellar_hooks_taken' } },
    { sprite: 'gold_pouch', x: 8, y: 10, text: 'cellar_purse', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'al_bucket', x: 7, y: 9, text: 'cellar_bucket' },
    { sprite: 'al_chair', x: 12, y: 7, text: 'cellar_stool' },
  ],
  tileTexts: { h: 'cellar_wall', '#': 'cellar_wall' },

  // Nobody down here.
  npcs: [],
};
