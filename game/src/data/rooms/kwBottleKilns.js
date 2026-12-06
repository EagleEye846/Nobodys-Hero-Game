// THE BOTTLE KILNS: the works' kiln yard, paved in brick, ringed by its five bottle kilns like great jars
// (four along the north wall, one in the south-west corner). The way on east is a gateway through the
// yard wall, and a drift of old packing straw in it has been burning for a hundred years: two blazes
// you can't get past, that Ves's gust would only fan. FLUES TEACH: an iron ash-pit door low in a stub
// of brick on the yard (its flue runs under the paving to the chimney standing on the wall right over
// the gateway). Ves gusts down it, and a moment later the chimney coughs a throatful of soot down onto
// the blazes and puts them out. Kiln number 5 (the north wall's east one) has its door buried to the
// lintel in packed ash that no gust shifts (the way into the Last Firing, a secret: its own flue is far
// away, in the chimney field, and blows the ash out of the door from inside). A purse under a heap by
// the south wall. Two wobblepots in the yard.
// (draft, 24 November 2026)
// Tile key (kilnTiles.js): #  bank top   W  bank face   .  ash over clay   ,  scoured clay   :  brick yard
//   m / M  brick wall top / face

export const KW_BOTTLE_KILNS = {
  id: 'kw_bottle_kilns',
  name: 'THE BOTTLE KILNS',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  music: 'kilnworks',
  ambience: 'ash_waste',
  weather: { kind: 'ash_still', flakes: 0.4, haze: 0.45 },
  battleArea: 'ashroad_road',
  vesWell: true,

  tiles: [
    '##################################',
    '##################################',
    '##mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm##',
    '##MMMMMMMMMMMMMMMMMMMMMMMMMMMMmm##',
    '##MMMMMMMMMMMMMMMMMMMMMMMMMMMMmm##',
    '##MMMMMMMMMMMMMMMMMMMMMMMMMMMMmm##',
    '##MMMMMMMMMMMMMMMMMMMMMMMMMMMMmm##',
    '#W.:::::::::::::::::::::::::::mm##',
    'W..:::::::::::::::::::::::::::mmmm',
    'W..::::::::::::::::::::::::::.....',
    ',,,:::::::::::::::::::::::::::....',
    ',,,:::::::::::::::::::::::::::mmmm',
    ',,,:::::::::::::::::::::::::::mm##',
    '#..:::::::::::::::::::::::::::mm##',
    '#...::::::::::::::::::::::::..mm##',
    '#.....................,.......mm##',
    '##......,..........,.........mm###',
    '###....................,....######',
    '##################################',
  ],

  playerStart: { x: 1, y: 11 },

  doors: [
    { x: 0, y: 10, w: 1, h: 3, to: 'kw_clay_pits', spawn: { x: 34, y: 8 } },
    { x: 33, y: 9, w: 1, h: 2, to: 'kw_drying_sheds', spawn: { x: 1, y: 10 } },
    // Into kiln number 5, once its door is clear (the gate below opens with `last_firing`, flipped from afar).
    { x: 21, y: 7, w: 3, h: 1, to: 'kw_last_firing', spawn: { x: 8, y: 12 } },
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The kilns along the north wall: 1, 2, 3, and 5 (its door heaped shut, a 5 painted on its shoulder).
    { sprite: 'kw_bottle_kiln', x: 3, y: 7, text: 'bottle_kiln' },
    { sprite: 'kw_bottle_kiln_b', x: 9, y: 7, text: 'bottle_kiln' },
    { sprite: 'kw_bottle_kiln', x: 15, y: 7, text: 'bottle_kiln' },
    { sprite: 'kw_bottle_kiln_heaped', x: 21, y: 7, text: 'kiln_five', opensWith: ['last_firing'], openLook: 'kw_bottle_kiln_cleared', openText: 'kiln_five_open' },
    // And number 4, in the south-west corner.
    { sprite: 'kw_bottle_kiln_b', x: 3, y: 16, text: 'bottle_kiln' },
    // FLUES TEACH: the mouth on the yard, and its chimney on the wall over the gateway.
    { sprite: 'kw_flue_mouth_1', x: 26, y: 13, text: 'flue_mouth_yard', flue: { id: 'gate', out: [31, 9], dir: 'down', reach: 1, soot: 2 } },
    { sprite: 'kw_chimney', x: 31, y: 8, chimney: 'gate', text: 'gate_chimney' },
    // The blazes in the gateway (the way on): out, they flip `gate_blaze` (nothing waits on it; they're
    // simply gone and walkable).
    { sprite: 'kw_blaze', x: 31, y: 9, blaze: 'blaze_a', animation: 'kw_blaze', speed: 0.12, text: 'blaze' },
    { sprite: 'kw_blaze', x: 31, y: 10, blaze: 'blaze_b', animation: 'kw_blaze', speed: 0.13, text: 'blaze' },
    // A heap by the south wall, and a purse under it.
    { sprite: 'ar_drift', x: 14, y: 15, heap: 1, text: 'heap' },
    { sprite: 'gold_pouch', x: 14, y: 15, buried: true, text: 'kilns_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'kw_saggars', x: 8, y: 15 },
    { sprite: 'kw_saggars_low', x: 27, y: 16 },
    { sprite: 'kw_shards', x: 18, y: 16, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 3 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'kw_saggars', x: 28, y: 7, decor: true },
    { sprite: 'cl6_tuft', x: 24, y: 17, walkable: true, decor: true },
    { sprite: 'kw_shards_b', x: 4, y: 10, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_bank', m: 'kw_wall', M: 'kw_wall', ':': 'kw_yard', ',': 'kw_clay' },

  // Two wobblepots rocking about the middle of the yard (x 8-20, rows 11-13), clear of the gateway and kiln 5.
  npcs: [
    { enemy: 'wobblepot', x: 10, y: 12, patrol: [7, 13], behaviour: 'patrol' },
    { enemy: 'wobblepot', x: 18, y: 11, patrol: [16, 21], behaviour: 'patrol' },
  ],
};
