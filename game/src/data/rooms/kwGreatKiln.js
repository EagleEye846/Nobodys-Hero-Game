// THE GREAT KILN: inside the works' biggest kiln, a brick dome you could stand a house in, open at the
// top to the sky where the crown has fallen in. Round its wall, four fire-mouths in their niches, cold.
// In the middle, the great grate over the main flue. FINALE: light all four (the ember relay) and the
// heat of the whole kiln goes up the middle and out of the top, and you ride it, all three of you, up
// and out over the works and down into the potter's yard (kw_potters_house).
//   - The last of the firebox's coal still smoulders by the arch (take the ember there).
//   - The ember lasts about a dozen steps here: the two south-west and west fire-mouths are near enough
//     to light from the coal; the north one only from a lit one near it, the north-east one only from the
//     north (a lit fire-mouth warms the ember again, as a lit brazier always does).
//   - The north and north-east mouths have ash fallen down their flues onto them: a heap in each niche, packed
//     in so that Ves's gust only packs it tighter. Two iron flue doors low by the wall blow out
//     through them: the one on the east side out of the NORTH fire-mouth (its heap blown down the dome),
//     the one on the west side out of the NORTH-EAST fire-mouth (its heap blown down the floor).
// `the_great_kiln` plays as you come in under the arch. No monsters.
// (draft, 24 November 2026)
// (draft, 29 Nov 2026, P2) Harder: a clock. The wind over the broken crown gets up every 44 s (`ashStorm`, 8 s
// long) and pours ash back down the north flues: when it clears, both niche heaps are laid back on their fire-mouths,
// and a lit fire-mouth with ash on it goes out (embers.js). The south-west and west mouths have no flue over
// them and stay lit. So: light those two at your leisure; then, between two storms, blow both flue doors, carry
// the ember on from the west mouth to the north and the north-east, and get onto the great grate while all four
// burn. The first storm's clearing says what happened ([kiln_storm]).
// Tile key (kilnTiles.js): #  bank top (outside)   m / M  the kiln's brick wall top / face   :  brick floor

export const KW_GREAT_KILN = {
  id: 'kw_great_kiln',
  name: 'THE GREAT KILN',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  indoors: true,
  music: 'kilnworks',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_still', flakes: 0.35, haze: 0.35, embers: 0.8 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // The ember: about a dozen steps between fires here (a lit fire-mouth warms it from a couple of tiles off).
  embers: { reach: 12 },
  ashStorm: { every: 44, lasts: 8, said: 'kiln_storm' },

  tiles: [
    '################################',
    '################################',
    '#############MM:MMM#############',
    '##########mMM::::::MMm##########',
    '#########MM::::::::::MM#########',
    '########M:::::::::::::::########',
    '#######m::::::::::::::::m#######',
    '######mM::::::::::::::::Mm######',
    '######m::::::::::::::::::m######',
    '######m::::::::::::::::::m######',
    '#####mM::::::::::::::::::Mm#####',
    '#####:::::::::::::::::::::m#####',
    '#####m::::::::::::::::::::m#####',
    '#####mm::::::::::::::::::mm#####',
    '######m::::::::::::::::::m######',
    '######m::::::::::::::::::m######',
    '######mm::::::::::::::::mm######',
    '#######:::::::::::::::::m#######',
    '########m::::::::::::::m########',
    '#########mm::::::::::mm#########',
    '##########mmm::::::mmm##########',
    '#############m::::m#############',
    '##############::::##############',
    '##############::::##############',
  ],

  playerStart: { x: 15, y: 21 },

  doors: [
    { x: 14, y: 23, w: 4, h: 1, to: 'kw_pug_mill', spawn: { x: 15, y: 3 } },
  ],

  // The heat of the whole kiln up through the middle and out of the top, once all four are lit.
  geysers: [
    { x: 15, y: 11, to: 'kw_potters_house', spawn: { x: 10, y: 11 }, hot: ['m1', 'm2', 'm3', 'm4'] },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_great_kiln` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The four fire-mouths in their niches: south-west, west, north and north-east.
    { sprite: 'kw_firemouth', x: 7, y: 17, brazier: 'm1', text: 'firemouth' },
    { sprite: 'kw_firemouth', x: 5, y: 11, brazier: 'm2', text: 'firemouth' },
    { sprite: 'kw_firemouth', x: 15, y: 2, brazier: 'm3', text: 'firemouth' },
    { sprite: 'kw_firemouth', x: 23, y: 5, brazier: 'm4', text: 'firemouth' },
    // Ash fallen down the north and north-east flues onto their fire-mouths.
    { sprite: 'ar_drift', x: 15, y: 2, heap: 1, text: 'niche_heap' },
    { sprite: 'ar_drift', x: 23, y: 5, heap: 1, text: 'niche_heap' },
    // The flue doors by the wall: the east one blows out of the north mouth, the west one out of the north-east one.
    { sprite: 'kw_flue_mouth', x: 23, y: 15, text: 'kiln_flue', flue: { id: 'north', out: [15, 2], dir: 'down', reach: 7 } },
    { sprite: 'kw_flue_mouth', x: 8, y: 14, text: 'kiln_flue', flue: { id: 'east', out: [23, 5], dir: 'down', reach: 6 } },
    // The great grate in the middle, and the firebox's last coal by the arch.
    // (draft, 27 Nov 2026) Z on it plays `the_great_kiln` the first time; after that, its own words.
    { sprite: 'kw_grate', x: 15, y: 11, walkable: true, flat: true, text: 'great_grate', after: 'the_great_kiln' },
    { sprite: 'kw_grate', x: 15, y: 11, walkable: true, flat: true, text: 'great_grate', notice: true, playScene: 'the_great_kiln', until: 'the_great_kiln' },
    { sprite: 'el_smoulder', x: 12, y: 19, text: 'firebox_coal', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    { sprite: 'kw_saggars_low', x: 19, y: 19 },
    { sprite: 'kw_shards', x: 20, y: 6, decor: true },
  ],
  tileTexts: { '#': 'kw_bank', m: 'kw_kiln_wall', M: 'kw_kiln_wall', ':': 'kw_kiln_floor' },
};
