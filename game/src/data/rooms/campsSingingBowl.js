// THE SINGING BOWL: the fifth camp. A round bowl of rock, ring on ring of ledges going up all
// round it like seats (B outside, b inside), with an aisle in from the west and another out to the
// south-east. In the middle, the singer's seat, worn smooth, with rings in the ash round it, and a
// tuning fork pushed into a crack beside it. Flick it and the bowl sings the note back, fuller,
// like a lot of voices (the_bowl_sings the first time, fork_rings after). No puzzle, no
// monsters: a sound moment. (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble
//   O  boulder   T  burnt tree   b / B  rock step and shelf (12 / 24 high)   *  a hot crack (solid)

export const CAMPS_SINGING_BOWL = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'camps_singing_bowl',
  // The room's name, for the Room Editor.
  name: "THE SINGING BOWL",
  // Drawn and lit as the Ash Road, with its own title card (THE OLD CAMPS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'camps',
  // "Six Stones" (src/data/music/lastCampTheme.js): six notes laid one on another, each on its
  // own instrument, very quiet; the same song all through the six old camps. And the wind under it.
  music: 'lastCamp',
  ambience: 'ash_waste',
  weather: 'ash_still',
  vesWell: true,
  // Warmer and redder the further east the camps go (src/overworld/lamplight.js).
  lamplight: { tint: '56, 26, 18' },

  tiles: [
    '##############################',
    '##########WWWWWWWWWW##########',
    '#######WWWBBBBBBBBBBWWW#######',
    '#####WWBBBBBBBBBBBBBBBBWW#####',
    '####WBBBBBbbbbbbbbbbBBBBBW####',
    '###WBBBBbbbbbbbbbbbbbbBBBBW###',
    '###BBBBbbb..........bbbBBBB###',
    '##WBBBbbb............bbbBBBW##',
    '##BBBBbb..............bbBBBB##',
    'WWBBBbb................bbBBB##',
    ':::....,...............bbBBB##',
    '::.....................bbBBB##',
    '##BBBbb................bbBBBWW',
    '##BBBBbb...........,,,bb....,:',
    '###BBBbbb.........,,,bb,.....:',
    '###BBBBbbb........,,bbbBB..###',
    '#####BBBBbbbbbbbbbbbbBBBB#####',
    '#######BBBBBBBBBBBBBBBB#######',
    '##########BBBBBBBBBB##########',
    '##############################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 10 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'camps_goat_crag', spawn: { x: 24, y: 5 } },
    { x: 29, y: 13, w: 1, h: 2, to: 'camps_last_fire', spawn: { x: 1, y: 9 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) The old banter at the east end is an optional look now (Z on the singer's seat, after the bowl sings).
    // Down the aisle into the floor of the bowl.
    { x: 8, y: 2, w: 1, h: 16, scene: 'the_bowl_sings' },
  ],

  // Things you can press Z on. `text` names a section of interactions/last_camp.txt.
  textFile: 'interactions/last_camp.txt',
  props: [
    { sprite: 'lc_sound_rings', x: 14, y: 10, flat: true, walkable: true },
    { sprite: 'lc_tuning_fork', x: 14, y: 9, animation: 'lc_tuning_fork', speed: 0.6, text: 'fork_again', playScene: 'fork_rings', glow: [{ dy: -16, bloom: 7, strength: 0.4, flicker: 0.2, color: '255, 236, 200' }] },
    // (draft, 27 Nov 2026) After the bowl has sung, the first Z on the singer's seat plays banter_polite_bowl
    // (optional: Bramble hums to the bowl, then tries a big one). Before and after, it reads as usual.
    { sprite: 'lc_shawl_seat', x: 14, y: 11, text: 'singer_seat', until: 'the_bowl_sings' },
    { sprite: 'lc_shawl_seat', x: 14, y: 11, text: 'singer_seat', notice: true, playScene: 'banter_polite_bowl', after: 'the_bowl_sings', until: 'banter_polite_bowl' },
    { sprite: 'lc_shawl_seat', x: 14, y: 11, text: 'singer_seat', after: 'banter_polite_bowl' },
    { sprite: 'lc_tuft', x: 20, y: 14, walkable: true },
    { sprite: 'lc_tuft_b', x: 9, y: 8, walkable: true },
  ],
  tileTexts: { '#': 'lc_rock', W: 'lc_rock', O: 'lc_boulder', T: 'lc_tree', b: 'bowl_tier', B: 'bowl_tier' },

  // None.
  npcs: [
  ],
};
