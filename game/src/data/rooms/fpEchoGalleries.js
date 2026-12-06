// THE ECHO GALLERIES (the Flint Pits, room 6 of 12): a maze of four ways in the chalk, every way alike in the
// dark. At the start a hand is carved in a chalk pillar, pointing up. At each fork the singer scratched her
// marks on a stone by the right way: notes going up the line. Z on one and it hums back the note; the wrong
// ways have no marks, and bend round in the dark and bring you out where you started (the doors at their
// ends). At the last fork, by the south way, a stone whose notes go DOWN the line, and hum wrong: that way
// is the secret (fp_singing_chamber). Forks: A (start: up), B (east), C (south), D (east, the way on; south,
// the secret). A prop smoulders at the start. Two knappers.
// (draft, 24 November 2026)
// (draft, 30 Nov 2026, A3: made hard) THE SINGER'S TUNE. The marks by the right ways are gone (they made it a
// walk). Now there's one stone, in the cave you come in by: her whole tune scratched on a line, seven notes,
// bottom, middle, top, middle, bottom, middle, top. The galleries are six forks in a row, every one a narrow way
// that splits up the screen and down it, every way alike in the dark: the tune is the way through, each note
// up or down from the last (up, up, down, down, up, up). A wrong way bends round and brings you out back in the
// cave, the coal gone out in the draught, the whole lot to do again. At the last fork the way down is the secret
// (the stone there hums wrong). Old props smoulder in niches facing the second, fourth and sixth forks: they
// light both ways alike and warm the coal (it lasts 16 tiles, and it's about 14 between them).
//   F1 (6,12) up   F2 (11,8) up   F3 (16,4) down   F4 (21,8) down   F5 (26,12) up   F6 (31,8) up (down: secret)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_ECHO_GALLERIES = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_echo_galleries',
  // The room's name, for the Room Editor.
  name: "THE ECHO GALLERIES",
  area: 'ashroad',
  titleArea: 'flintpits',
  tileLook: 'flint',
  // Under the ground: lit as it's lit (no sky; daylight.js), with any shaft to the sky carrying the hour.
  underground: true,
  music: 'flintPits',
  echo: 'cave',
  battleArea: 'flint_gallery',
  vesWell: true,
  // No lamplight: the dark and the light in it are the pits' own (flintPits.js).
  lamplight: false,
  ambience: 'deep_vug',
  emberDark: 0.9,
  embers: { reach: 16 },

  tiles: [
    '####################################',
    '################WWWW################',
    '################....################',
    '###########WWWWW.##############WWWWW',
    '###########..,,..####WWWW######..,..',
    '###########.#.##.W###....#####W.#.##',
    '###########.####..###.########..####',
    '######WWWWW.W###.WWWW.W###WWWWW.W###',
    '###W##..,....###..,....###..,....###',
    '##W.W#.#.##.######.#W.###W.#.##.W###',
    '#W...W,####.WWW#####..#W#..####..###',
    'W......####....######.W.WW.####.WWW#',
    '.......##############..,,..####....#',
    '...,...###################.#########',
    '#....#.WWW################.WWW######',
    '######....################....######',
    '####################################',
    '####################################',
  ],

playerStart: { x: 1, y: 12 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: 'fp_miners_rest', spawn: { x: 24, y: 7 } },
    // The way on, east from the sixth fork.
    { x: 35, y: 4, w: 1, h: 1, to: 'fp_deep_shaft', spawn: { x: 1, y: 27 } },
    // The wrong ways: they bend round in the dark and come out at the start.
    { x: 9, y: 15, w: 1, h: 1, to: 'fp_echo_galleries', spawn: { x: 3, y: 12 } },
    { x: 14, y: 11, w: 1, h: 1, to: 'fp_echo_galleries', spawn: { x: 3, y: 12 } },
    { x: 19, y: 2, w: 1, h: 1, to: 'fp_echo_galleries', spawn: { x: 3, y: 12 } },
    { x: 24, y: 5, w: 1, h: 1, to: 'fp_echo_galleries', spawn: { x: 3, y: 12 } },
    { x: 29, y: 15, w: 1, h: 1, to: 'fp_echo_galleries', spawn: { x: 3, y: 12 } },
    // The way that hums wrong.
    { x: 34, y: 12, w: 1, h: 1, to: 'fp_singing_chamber', spawn: { x: 7, y: 2 } },
  ],

  // (draft, 26 Nov 2026) The first wrong way walked to its end gets a line (round_again); after that they loop quietly.
  // (30 Nov 2026) On the first fork's wrong way (the scene's two stand behind you there).
  cutscenes: [{ x: 8, y: 15, w: 1, h: 1, scene: 'round_again' }],

  textFile: 'interactions/flintpits.txt',
  props: [
    { sprite: 'fp_hand_pillar', x: 4, y: 10, text: 'carved_hand' },
    { sprite: 'fp_prop_smoulder', x: 2, y: 10, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'smoulder_prop' },
    // (30 Nov 2026) The singer's tune, the whole of it, on one stone in the cave.
    { sprite: 'fp_marked_stone', x: 2, y: 14, text: 'singers_tune' },
    // Old props smouldering in niches facing the second, fourth and sixth forks.
    { sprite: 'fp_prop_smoulder', x: 12, y: 8, animation: 'fp_prop_smoulder', speed: 0.24, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 22, y: 8, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 32, y: 8, animation: 'fp_prop_smoulder', speed: 0.23, emberSource: true, text: 'smoulder_prop' },
    // By the last fork's way down: the stone that hums wrong.
    { sprite: 'fp_marked_stone_odd', x: 32, y: 10, text: 'marks_wrong' },
    { sprite: 'fp_prop', x: 1, y: 11, text: 'pit_prop' },
    { sprite: 'fp_antler_pick', x: 15, y: 4, flat: true, walkable: true, text: 'antler_pick' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): moved onto the new ways 30 Nov 2026.
    { sprite: 'fp_antler_pick', x: 23, y: 12, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face' },

  // (30 Nov 2026) One knapper on the way between the second and third forks, one between the fourth and fifth.
  npcs: [
    { enemy: 'knapper', x: 13, y: 4, patrol: [12, 15], behaviour: 'patrol' },
    { enemy: 'knapper', x: 23, y: 12, patrol: [22, 25], behaviour: 'patrol' },
  ],
};
