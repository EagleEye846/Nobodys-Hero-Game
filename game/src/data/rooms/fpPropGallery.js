// THE PROP GALLERY (the Flint Pits, room 3 of 12): a long gallery held up by timber props, east and west.
// Halfway along, the floor is gone: an old sump drops away across the whole gallery (x 20-21). Over it, the
// roof is cracked right through, and the slab is held up by one prop at the near edge, dry and grey as
// paper. (draft, 24 November 2026; made a longer, linked puzzle 29 November 2026)
// THE PUZZLE, five linked steps in the dark:
//   1. Bramble takes a coal off the prop glowing from inside (4,5). It lasts seven tiles of walking, and the
//      dry prop is fourteen away.
//   2. The miners' old fire-basket (12,5) would do as a halfway fire, but ash came down a crack in the roof
//      and buried it: Ves blows the heap off (east it lands by the dry prop, west back down the gallery;
//      both harmless, and nothing else blows).
//   3. Light the basket; warm the coal at it.
//   4. Past it the floor sags over the old workings (x 14-17, `!`), and you only see that in the coal's light.
//      Cross it without stopping: it gives way about half a second after you step on it, and the wave of it
//      falling behind you is slower than walking (crumble.js). Stop, and you're through into the old gallery
//      below, back at the west end, hurt; the basket stays lit, so it's only the walk again.
//   5. Burn the dry prop from the little island at the gap's edge (18-19): the slab comes down across the
//      sump, and the old boards that were wedged under it drop flat over the bad floor (planks, on the
//      same switch), so the way back west is safe from then on.
// A fug in the east; a knapper in the side bay south; a purse in the bay north.
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_PROP_GALLERY = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_prop_gallery',
  // The room's name, for the Room Editor.
  name: "THE PROP GALLERY",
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
  ambience: 'deep_tight',
  emberDark: 0.95,
  embers: { reach: 7 },
  // (29 Nov 2026) The sagging floor before the gap: fall through and you're back at the west end, hurt; once
  // the slab is down, the boards lie over it (crumble.js).
  crumble: {
    drops: [{ x: 14, y: 5, w: 4, h: 3, to: 'fp_prop_gallery', spawn: { x: 1, y: 6 } }],
    planks: [{ x: 14, y: 6, w: 4, h: 1, lever: 'gallery_slab' }],
  },

  tiles: [
    '#############################WWW######',
    '###########################WW...W#####',
    '###########################W.....W####',
    'W#WWWWWWW####WW#WW#W####W##.......###W',
    'WWWWWWWWWWWWWWWWWWWW##WWWWWW.....WWWWW',
    '..............!!!!..//................',
    '...........,,,!!!!..//....,,,,,.......',
    '..........,,,.!!!!..//...,,,,,,,......',
    '..######W..#########//##############..',
    '######WW...WW#######//################',
    '######W.....W#########################',
    '######.......#########################',
    '######......##########################',
    '########...###########################',
    '######################################',
    '######################################',
  ],

playerStart: { x: 1, y: 6 },

  doors: [
    { x: 0, y: 5, w: 1, h: 4, to: 'fp_knapping_floor', spawn: { x: 32, y: 16 } },
    { x: 37, y: 5, w: 1, h: 4, to: 'fp_smoke_sump', spawn: { x: 1, y: 5 } },
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    // The prop glowing from inside: where the coal comes from.
    { sprite: 'fp_prop_smoulder', x: 4, y: 5, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'glowing_prop' },
    // The dry prop at the edge of the gap, holding up the cracked slab.
    { sprite: 'fp_prop_dry', x: 19, y: 5, burns: 'gallery_slab', scorch: 'fp_prop_scorch', text: 'dry_prop' },
    // The slab, once it's down across the gap.
    { sprite: 'fp_slab', x: 20, y: 6, flat: true, walkable: true, slab: 'gallery_slab', tiles: [[20, 6], [21, 6]], text: 'slab' },
    // The miners' fire-basket halfway along, buried in ash that came down a crack in the roof.
    { sprite: 'aw_brazier', x: 12, y: 5, brazier: true, light: 40, text: 'gallery_basket' },
    { sprite: 'ar_drift', x: 12, y: 5, heap: 1, text: 'gallery_ash' },
    // The gallery's props, a set every few paces, one cracked.
    { sprite: 'fp_prop', x: 8, y: 7, text: 'pit_prop' },
    { sprite: 'fp_prop', x: 12, y: 7, text: 'pit_prop' },
    { sprite: 'fp_prop', x: 25, y: 5, text: 'pit_prop' },
    { sprite: 'fp_prop_cracked', x: 29, y: 7, text: 'cracked_prop' },
    { sprite: 'fp_prop', x: 34, y: 5, text: 'pit_prop' },
    // A purse in the bay to the north.
    { sprite: 'gold_pouch', x: 30, y: 1, text: 'gallery_pouch', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'fp_antler_pick', x: 8, y: 12, flat: true, walkable: true, text: 'antler_pick' },
    { sprite: 'fp_flake_heap', x: 27, y: 2, flat: true, walkable: true, text: 'flake_heap' },
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face', '/': 'sump_gap', ',': 'flakes_floor' },

  npcs: [
    { enemy: 'fug', x: 30, y: 6, patrol: [26, 35], behaviour: 'patrol' },
    { enemy: 'knapper', x: 9, y: 11, patrol: [7, 11], behaviour: 'patrol' },
  ],
};
