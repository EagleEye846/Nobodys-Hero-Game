// THE SCHOOLHOUSE: one room, desks in rows, a slate on every desk, and the board
// with the last lesson on it. `the_slates` as you come in: WHAT I WANT TO BE, and most of them say THE HERO.
// Bramble goes quiet; Ves says one dry, kind thing. No puzzle, no monsters.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_SCHOOLHOUSE = {
  id: 'fd_schoolhouse',
  name: "THE SCHOOLHOUSE",
  area: 'ashroad',
  titleArea: 'cinderford',
  tileLook: 'cinder',
  textFile: 'interactions/cinderford.txt',
  music: 'cinderford',
  ambience: 'ash_waste',
  indoors: true,
  lamplight: { tint: '50, 44, 40' },

  tiles: [
    '######################',
    '#hhhhhhhhhhhhhhhhhhhh#',
    '#hhhhhhhhhhhhhhhhhhhh#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '###########D##########',
    '###########D##########',
  ],

  playerStart: { x: 11, y: 13 },

  doors: [
    { x: 11, y: 15, w: 1, h: 1, to: 'fd_backstreets', spawn: { x: 16, y: 14 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_slates` is optional now: Z on the prop it's about (props below).
  ],

  props: [
    // (draft, 27 Nov 2026) Z on it plays `the_slates` the first time; after that, its own words.
    { sprite: 'fd_blackboard', x: 9, y: 4, text: 'blackboard', after: 'the_slates' },
    { sprite: 'fd_blackboard', x: 9, y: 4, text: 'blackboard', notice: true, playScene: 'the_slates', until: 'the_slates' },
    { sprite: 'fd_desk', x: 5, y: 7, text: 'slate' },
    { sprite: 'fd_desk', x: 8, y: 7, text: 'slate' },
    { sprite: 'fd_desk', x: 13, y: 7, text: 'slate' },
    { sprite: 'fd_desk', x: 16, y: 7, text: 'slate' },
    { sprite: 'fd_desk', x: 5, y: 10, text: 'slate' },
    { sprite: 'fd_desk', x: 8, y: 10, text: 'slate_odd' },
    { sprite: 'fd_desk', x: 13, y: 10, text: 'slate' },
    { sprite: 'fd_desk', x: 16, y: 10, text: 'slate_small' },
  ],
};
