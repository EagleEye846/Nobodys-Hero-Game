// THE SWEEP'S HOUSE (a secret, 23 November 2026): Old Brush's, off the Swept Street (its door at 33,5).
// He was Hearth's chimney sweep, and swept his own step every morning until one morning last winter he
// didn't. He'd nobody, and nobody in the street could bring themselves to be the first to sweep it for
// him, so the ash heaped against his door. Ves's gust sweeps it. Inside: a narrow house, deep and tall,
// gone cold. On the back wall his brushes, every size there is, fanned out on their rods; the fireplace,
// and the soot that came down the chimney the day the sky fell, in a cone nearly to the mantel, and the
// only light, coming down the chimney from the sky; his bed in the nook, his chair, his mug. By the
// fireplace, on two pegs, his brush-brolly, and a note pinned under it: for whoever sweeps his step.
// (The Sweep's Brolly, Ves's.) PUZZLE-FREE, no monsters, no music: the wind down the chimney.
// Tile key (src/overworld/hearthTiles.js, hearth, indoors):
//   #  the dark under the rafters   h  a wall, sooty plaster and beams   o  old boards
// (draft)

// The daylight down the chimney, grey, falling on the soot.
const CHIMNEY_LIGHT = [{ dy: -18, bloom: 12, strength: 0.32, flicker: 0.05, color: '200, 204, 210' }, { dy: 2, pool: 44, strength: 0.4, flicker: 0.05, color: '196, 200, 206' }];
// The street's light through the open door behind you.
const DOOR_LIGHT = [{ dy: 0, pool: 40, strength: 0.3, flicker: 0.03, color: '210, 196, 170' }];

export const SECRET_SWEEPS_HOUSE = {
  // Used to remember things about this room (like what's been taken) and for doors.
  id: 'secret_sweeps_house',
  // The room's name, for the Room Editor.
  name: "THE SWEEP'S HOUSE",
  area: 'hearth',
  // No song in here: only the wind, coming down the chimney.
  music: null,
  ambience: 'ash_waste',
  vesWell: true,
  indoors: true,

  tiles: [
    '############',
    'hhhhhhhhhhhh',
    'hhhhhhhhhhhh',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#ooooooooohh',
    '#oooooooooo#',
    'hhhoooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '##oooooooo##',
    '#####oo#####',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 5, y: 12 },

  // Out onto the street a step below the door (33,7): its step (33,6) is where the heap lay, and a heap's
  // place is solid until the room has put it back where it was blown to.
  doors: [
    { x: 5, y: 13, w: 2, h: 1, to: 'hearth_swept_street', spawn: { x: 33, y: 7 } },
  ],

  cutscenes: [],

  textFile: 'interactions/ch6_secrets.txt',
  props: [
    // The back wall: the brolly on its pegs, the fireplace and its cone of soot, the kettle, the brushes.
    { sprite: 'sx_brolly_peg', x: 2, y: 3, text: 'sweep_brolly', gives: 'sweeps_brolly', taken: { sprite: 'sx_brolly_peg_bare', text: 'sweep_brolly_taken' } },
    { sprite: 'sx_soot_cone', x: 4, y: 3, text: 'sweep_soot', glow: CHIMNEY_LIGHT },
    { sprite: 'al_kettle', x: 6, y: 3, text: 'sweep_kettle' },
    { sprite: 'sx_brush_fan', x: 8, y: 3, text: 'sweep_brushes' },
    // His chair by the cold fire, and his mug.
    { sprite: 'al_chair', x: 6, y: 6, text: 'sweep_chair' },
    { sprite: 'in_stool_mug', x: 7, y: 6, text: 'sweep_mug' },
    // The bed in the nook under the half wall.
    { sprite: 'bed', x: 1, y: 10, text: 'sweep_bed' },
    // The boots by the door, and the light from the street.
    { sprite: 'al_shoe', x: 8, y: 11, text: 'sweep_boots' },
    { sprite: 'hd_swept_drift', x: 4, y: 12, walkable: true, flat: true, decor: true, glow: DOOR_LIGHT },
  ],
  tileTexts: { h: 'sweep_wall', '#': 'sweep_wall' },

  // Nobody here now.
  npcs: [],
};
