// UNDER THE BOARDS (a secret): the dark under Saltcombe's market, between the stilts the town stands
// on. Down through the hatch in the market's lower boards (saltcombe_market 28,21): it lies flush
// with the planks, and a tarred line on a cleat beside it (29,21) is what lifts it, from above (a
// counterweight under the boards swings it up). The hints are all in the market: the cold draught
// and the slap of water round a square of boards that don't match, and the cat asleep with its
// nose to the crack. Ves and Bramble say nothing about it.
// Down here: wet shingle under the market, the stilts in rows, the sea coming in under the town to
// the south, thin light down through the gaps in the planks overhead and rain dripping through. The
// smugglers' hole: their kegs and crates, a black-tarred boat drawn up on the shingle, a slate of
// tallies, and their sea chest with the WHALER'S HARPOON in it (2.2 SHOOT, a notch over the
// chandlery's harpoon and cutlass). A purse (80). PUZZLE-FREE, no monsters.
// The way out is the rope ladder up to the hatch (15,2).
// Tile key (see src/overworld/coastTiles.js, saltcombe, indoors):
//   #  wall top (solid)   W  the quay's board wall (solid)   q  wet shingle   ;  shallows (walk)
//   ~  the sea under the town (solid)   I  a stilt (solid)
// (draft)

// The grey daylight through the gaps in the boards overhead.
const SHAFT_LIGHT = [{ dy: 4, pool: 46, strength: 0.32, flicker: 0.05, color: '190, 205, 200' }];

export const SECRET_SALTCOMBE_UNDER = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'secret_saltcombe_under',
  // The room's name, for the Room Editor.
  name: 'UNDER THE BOARDS',
  // The region it's in (src/data/areas.js): the title card, the storm look and the battle background.
  area: 'saltcombe',
  // "Salt and Rope (Indoors)", muffled under the town, and the rain on the boards overhead.
  music: 'saltcombeIndoor',
  musicAfter: { scene: 'the_light_answers', song: 'saltcombeAfterIndoor' },
  ambience: 'hulk_storm',
  // After chapter 5 the storm is over: no rain on the boards, and the room's `_calm` words.
  calmAfter: { scene: 'the_light_answers', ambience: 'calm_hulk' },
  vesWell: true,
  indoors: true,

  tiles: [
    '########################',
    '#WWWWWWWWWWWWWWWWWWWWWW#',
    '#qqqqIqqqqqqqqqqqqqIqqq#',
    '#qqqqqqqqqqqqqqqqqqqqqq#',
    '#qqqqqqqqqIqqqqqqqqqqqq#',
    '#qqqIqqqqqqqqqqqqIqqqqq#',
    '#qqqqqqqqqqqq;;qqqqqqqq#',
    '#qqq;;qqqqq;;;;;;;qqq;;#',
    '#;;;;;;;I;;;;~~~~;;;;;;#',
    '#;;;~~~~~~~~~~~~~~~~;I;#',
    '~~~~~~~~~~~~I~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~',
  ],

  // Where the player starts, in tile coordinates: at the foot of the ladder.
  playerStart: { x: 15, y: 3 },

  // Up the ladder, back out through the hatch.
  doors: [
    { x: 15, y: 2, w: 1, h: 1, to: 'saltcombe_market', spawn: { x: 28, y: 20 } },
  ],

  cutscenes: [],

  textFile: 'interactions/saltcombe.txt',
  props: [
    // The ladder up to the hatch, and the light coming down it.
    { sprite: 'sd_rope_ladder', x: 15, y: 2, text: 'under_ladder', walkable: true },
    // The smugglers' hole, in the west, where the boards are lowest.
    { sprite: 'c5_barrels', x: 2, y: 2, text: 'under_kegs' },
    { sprite: 'c5_crates_stack', x: 7, y: 2, text: 'under_crates' },
    { sprite: 'c5_chest', x: 2, y: 4, text: 'under_chest', gives: 'whalers_harpoon', taken: { sprite: 'c5_chest_open', text: 'chest_empty' } },
    { sprite: 'gold_pouch', x: 6, y: 5, text: 'under_pouch', gold: 80, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'sign', x: 11, y: 2, text: 'under_tally' },
    { sprite: 'c5_lantern_fallen', x: 8, y: 4, text: 'under_lantern', walkable: true },
    { sprite: 'c5_rope_coil', x: 4, y: 3, text: 'under_rope', walkable: true },
    // Their boat, drawn up on the shingle, nose to the sea.
    { sprite: 'c5_rowboat', x: 18, y: 6, text: 'under_boat' },
    // The light through the gaps in the planks, and what the sea leaves under a town.
    { sprite: 'ln_light_shafts', x: 13, y: 3, flat: true, walkable: true, glow: SHAFT_LIGHT },
    { sprite: 'ln_light_shafts', x: 4, y: 6, flat: true, walkable: true, glow: SHAFT_LIGHT },
    { sprite: 'c5_crab_trail', x: 10, y: 6, flat: true, walkable: true },
    { sprite: 'c5_wrack_line', x: 6, y: 7, flat: true, walkable: true },
    { sprite: 'c5_puddle', x: 20, y: 3, flat: true, walkable: true },
    { sprite: 'c5_rock_weedy', x: 21, y: 4, text: 'under_rocks' },
    { sprite: 'c5_net_torn', x: 16, y: 5, flat: true, walkable: true },
  ],
  tileTexts: { W: 'under_wall', '#': 'under_wall', I: 'under_stilt', '~': 'under_sea', q: 'under_shingle', ';': 'under_shallows' },

  // None: a secret.
  npcs: [],
};
