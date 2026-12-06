// THE MILL RACE: the farm's mill, on the stream that comes down off the high wood. The ash never
// settled on running water: the race is still clear, a dark line through the grey, and the wheel still
// turns in it, slowly, a hundred years on, with nobody to grind for. The mill house buried to its sills.
// On its door frame, the children's heights in pencil, year on year, and at the very bottom a mark that
// says PARSNIP (twice, at the same height). Z on the ripples in the race plays the_mill_race (optional). Z on
// the marks: mill_heights (it also marks read_parsnip_dish: you know the tortoise's name). By the race,
// the stump of a cherry tree and the mill's old sign, painted with the tree in flower.
// PUZZLE-FREE, no monsters (the saddest, prettiest place: leave it quiet).
// (draft, 23 November 2026)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  an old track under the ash   ,  burnt stubble
//   ~  water (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const AW_MILL_RACE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'aw_mill_race',
  // The room's name, for the Room Editor.
  name: "THE MILL RACE",
  // Drawn and lit as the Ash Road, with its own title card (THE BURIED WOODS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'ashwoods',
  // The Ash Road song for now (the buried woods have no song of their own yet).
  music: 'ash',
  ambience: 'ash_waste',
  battleArea: 'ashroad',
  vesWell: true,
  race: { dir: "right" },

  tiles: [
    '####################################',
    '###WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW###',
    '##W.....,.......,......,.........W##',
    '#W..,......,......,.......,.......W#',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    'XXXXXXXXXX.....,......,....XXXXXXXXX',
    '#.,.......,......,.......,.......,.#',
    '#....,.......,........,......,.....#',
    '#W......,......,...........,......W#',
    '#.....,......,.......,.......,.....#',
    '#..,.......,.......,......,.......,.',
    ':::::::::...,.....::::::::::.......:',
    ':....,..:::::::::::.,....,.:::::::::',
    '#W...,.......,......,.......,....W##',
    '##W......,......,......,.......W####',
    '###WW.......,.......,.......WWW#####',
    '#####WWWW......,.......WWWWW########',
    '#########WWWWWWWWWWWWWW#############',
    '####################################',
  ],

  playerStart: { x: 1, y: 12 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: "aw_grey_meadow", spawn: { x: 38, y: 9 } },
    { x: 35, y: 12, w: 1, h: 2, to: "aw_threshing_floor", spawn: { x: 1, y: 8 } },
  ],

  // (27 Nov 2026) No scenes on the floor any more: the race is an optional look (the ripples, below).
  cutscenes: [
  ],

  textFile: 'interactions/ashwoods.txt',
  props: [
    { sprite: "aw_mill", x: 14, y: 8, text: "mill" },
    // (draft, 27 Nov 2026) Optional: Z on the ripples in the race (from the bank at 24,6) plays the_mill_race
    // (Bramble washes his face, and goes in). After it, the race reads as usual.
    { sprite: "mw_ripples", x: 24, y: 5, text: "race", flat: true, walkable: true, animation: "mw_ripples", speed: 0.22, notice: true, playScene: "the_mill_race", until: "the_mill_race" },
    // The heights on the door frame: Z plays mill_heights (and remembers the name).
    { sprite: "aw_doorstep", x: 16, y: 9, playScene: "mill_heights", until: "mill_heights" },
    { sprite: "aw_doorstep", x: 16, y: 9, text: "mill_heights_again", after: "mill_heights" },
    { sprite: "aw_millwheel", x: 19, y: 6, text: "millwheel", animation: "aw_millwheel", speed: 0.22 },
    { sprite: "aw_cherry_stump", x: 6, y: 7, text: "cherry_stump" },
    { sprite: "aw_mill_sign", x: 8, y: 7, text: "mill_sign" },
    { sprite: "aw_flowers_white", x: 4, y: 7, walkable: true, flat: true, text: "race_flowers" },
    { sprite: "aw_flowers_blue", x: 28, y: 7, walkable: true, flat: true, text: "race_flowers" },
    { sprite: "aw_flowers_red", x: 30, y: 8, walkable: true, flat: true, text: "race_flowers" },
    { sprite: "aw_flowers_white", x: 11, y: 7, walkable: true, flat: true, text: "race_flowers" },
    { sprite: "al_bucket", x: 25, y: 9, text: "mill_bucket" },
    { sprite: "aw_crown_b", x: 3, y: 3, decor: true },
    { sprite: "aw_crown", x: 30, y: 3, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // kept quiet: a little green on the bank, a fern, a fungus stump in the south corner.
    { sprite: "cl6_green_patch", x: 20, y: 15, walkable: true, flat: true, decor: true },
    { sprite: "cl6_fern", x: 6, y: 10, walkable: true, decor: true },
    { sprite: "cl6_tuft", x: 30, y: 9, walkable: true, decor: true },
    { sprite: "cl6_bracket_stump", x: 31, y: 14, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": "woods_drift", W: "woods_drift", "~": "race", X: "race_bank" },

  // None: leave it quiet.
  npcs: [
  ],
};
