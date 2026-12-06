// THE POST OFFICE: indoors, the one room in Cinderford with its roof on. A
// counter, a wall of pigeonholes with the letters still in them, and Mr Penny, a very old pigeon, still sorting
// the same post every morning "in case". He asks you to carry three letters back to Hearth (mr_pennys_errand,
// the first time you come up to him). A save crystal: a safe room. No monsters.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_POST_OFFICE = {
  id: 'fd_post_office',
  name: "THE POST OFFICE",
  area: 'ashroad',
  titleArea: 'cinderford',
  tileLook: 'cinder',
  textFile: 'interactions/cinderford.txt',
  music: 'cinderford',
  ambience: 'ash_waste',
  indoors: true,
  lamplight: { tint: '60, 46, 34' },

  tiles: [
    '####################',
    '#hhhhhhhhhhhhhhhhhh#',
    '#hhhhhhhhhhhhhhhhhh#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '##########D#########',
    '##########D#########',
  ],

  playerStart: { x: 10, y: 11 },

  doors: [
    { x: 10, y: 13, w: 1, h: 1, to: 'fd_market_cross', spawn: { x: 10, y: 8 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) A band right across the room just inside the door (row 10), not a patch in the middle.
    { x: 1, y: 10, w: 18, h: 1, scene: 'mr_pennys_errand' },
  ],

  props: [
    { sprite: 'fd_pigeonholes', x: 2, y: 3, text: 'pigeonholes' },
    { sprite: 'fd_counter', x: 8, y: 5, text: 'counter' },
    { sprite: 'fd_penny', x: 13, y: 5, npc: 'cinderford_penny', cast: 'penny', animation: 'fd_penny', speed: 0.35 },
    { sprite: 'fd_letters', x: 16, y: 4, text: 'undeliverable' },
    { sprite: 'savepoint', x: 3, y: 9, save: true },
    // (draft, 28 Nov 2026) The updraft (travel, `cinderford`; you travel from a save point).
    { sprite: 'travel_draft', x: 4, y: 9, travel: 'cinderford', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
  ],
};
