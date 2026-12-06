// THE STRONGROOM: the bank's strongroom (a secret), reached by hauling up onto the
// bank's roof from the market place (the ring over its front) and dropping in through the skylight. The town's
// last pay packets on their shelves, each labelled for its worker; one envelope says FOR THE NEXT MAYOR, and the
// coat under it. `the_strongroom` as you land (Ves and Bramble only react once you're in). Out through the bank's
// front door into the market. Something left for whoever came next.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_STRONGROOM = {
  id: 'fd_strongroom',
  name: "THE STRONGROOM",
  area: 'ashroad',
  titleArea: 'cinderford',
  tileLook: 'cinder',
  textFile: 'interactions/cinderford.txt',
  music: 'cinderford',
  ambience: 'ash_waste',
  indoors: true,
  secret: true,
  lamplight: { tint: '40, 36, 34' },

  tiles: [
    '##################',
    '#hhhhhhhhhhhhhhhh#',
    '#hhhhhhhhhhhhhhhh#',
    '#oooooooooooooooo#',
    '#oooooooooooooooo#',
    '#oooooooooooooooo#',
    '#oooooooooooooooo#',
    '#oooooooooooooooo#',
    '#oooooooooooooooo#',
    '#oooooooooooooooo#',
    '#########D########',
    '#########D########',
  ],

  playerStart: { x: 9, y: 6 },

  doors: [
    { x: 9, y: 11, w: 1, h: 1, to: 'fd_market_cross', spawn: { x: 32, y: 11 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_strongroom` is optional now: Z on the prop it's about (props below).
  ],

  props: [
    { sprite: 'fd_pay_packets', x: 2, y: 3, text: 'pay_packets' },
    // (draft, 27 Nov 2026) Z on it plays `the_strongroom` the first time; after that, its own words.
    { sprite: 'fd_pay_packets', x: 12, y: 3, text: 'pay_packets', after: 'the_strongroom' },
    { sprite: 'fd_pay_packets', x: 12, y: 3, text: 'pay_packets', notice: true, playScene: 'the_strongroom', until: 'the_strongroom' },
    { sprite: 'fd_strongbox', x: 7, y: 3, text: 'next_mayor', gives: 'mayors_coat', taken: { text: 'next_mayor_taken' } },
    { sprite: 'gold_pouch', x: 14, y: 8, text: 'strongroom_purse', gold: 400, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
  ],
};
