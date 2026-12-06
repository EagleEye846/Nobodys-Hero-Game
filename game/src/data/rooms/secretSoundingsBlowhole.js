// THE BLOWHOLE (a secret, 2026-11-22): behind a false rock in the Tide Stair's top gallery (the north
// wall at 14,1). Every time the sea breathes in at the foot of the stair, it pushes the air up the shaft
// and out through here, so the drip by the wall blows sideways into the rock. Inside: a tall crack of a
// cave going up to a blowhole in the cliff top, a coin of grey daylight high above and rain coming down
// it, sea-glass grown in the wet. Somebody of the old sounders' crew used it as a hidey-hole: a bedroll,
// a mug, a tin box of pay, and a chest (a Brine Tonic). PUZZLE-FREE, no monsters. The way out is the gap
// at the bottom (6-7, row 9), back to the gallery under the false rock (soundings_tide_stair 14,2).
// Tile key (see src/overworld/coastTiles.js, soundings):
//   #  rock top (solid)   W  cave rock face (solid)   .  wet slate   q  shingle   x  glowing sea-glass (solid)
// (draft)

// The light off a lump of sea-glass: a small bloom and a pool round it.
const GLASS_GLOW = [{ dy: -8, bloom: 10, strength: 0.45, flicker: 0.1, color: '120, 240, 220' }, { dy: 2, pool: 40, strength: 0.38, flicker: 0.05, color: '120, 240, 220' }];
// The daylight down the blowhole.
const SKY_LIGHT = [{ dy: 6, pool: 52, strength: 0.42, flicker: 0.06, color: '190, 214, 206' }];

export const SECRET_SOUNDINGS_BLOWHOLE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'secret_soundings_blowhole',
  // The room's name, for the Room Editor.
  name: 'THE BLOWHOLE',
  // The region it's in (src/data/areas.js): the title card, the storm look and the battle background.
  area: 'soundings',
  // The Soundings' song, and the sounds of a sea cave under it.
  music: 'soundings',
  ambience: 'sea_cave',
  // After chapter 5 the storm is over (`calmAfter`): the same cave sounds, and any `_calm` words.
  calmAfter: { scene: 'the_light_answers', ambience: 'sea_cave' },
  vesWell: true,

  tiles: [
    '##############',
    '#WWWWWWWWWWWW#',
    '#WWWW....WWWW#',
    '#xWW......WWx#',
    '#W..........W#',
    '#x....qq....x#',
    '#.....qqq....#',
    '#W...........#',
    'WWW.........WW',
    '######..######',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 6, y: 7 },

  doors: [
    { x: 6, y: 9, w: 2, h: 1, to: 'soundings_tide_stair', spawn: { x: 14, y: 2 } },
  ],

  cutscenes: [],

  textFile: 'interactions/soundings.txt',
  props: [
    // The coin of daylight down the blowhole, falling on the shingle in the middle.
    { sprite: 'sy_dim_shaft', x: 6, y: 5, text: 'blow_shaft', flat: true, walkable: true, glow: SKY_LIGHT },
    // The sounder's hidey-hole: a bedroll on a ledge, a mug, the pay tin, a chest.
    { sprite: 'r3a_bedroll', x: 2, y: 4, text: 'blow_bedroll', walkable: true, flat: true },
    { sprite: 'in_stool_mug', x: 4, y: 4, text: 'blow_mug' },
    { sprite: 'c5_chest', x: 10, y: 4, text: 'blow_chest', gives: 'brine_tonic', taken: { sprite: 'c5_chest_open', text: 'chest_empty' } },
    { sprite: 'gold_pouch', x: 11, y: 7, text: 'blow_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'sign', x: 9, y: 2, text: 'blow_marks' },
    // Sea-glass grown in the wet, and the cave's own leavings.
    { sprite: 'sd_glass_rock', x: 1, y: 6, text: 'sound_glass', glow: GLASS_GLOW },
    { sprite: 'sd_glass_bed', x: 9, y: 7, flat: true, walkable: true },
    { sprite: 'sd_stalagmite', x: 12, y: 6, text: 'sound_stalagmites' },
    { sprite: 'sd_scree', x: 3, y: 7, flat: true, walkable: true },
    { sprite: 'c5_stalactite_drip', x: 5, y: 2, text: 'blow_drip', animation: 'c5_stalactite_drip', speed: 0.5 },
    { sprite: 'c5_puddle', x: 7, y: 6, flat: true, walkable: true },
  ],
  tileTexts: { '#': 'sound_rock', W: 'sound_rock', x: 'sound_glass', q: 'hall_shingle' },

  npcs: [],
};
