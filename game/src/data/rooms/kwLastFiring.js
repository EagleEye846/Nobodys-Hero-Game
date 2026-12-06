// THE LAST FIRING (secret): inside kiln number 5 in the kiln yard, sealed since the afternoon it was loaded.
// Its door was buried to the lintel in packed ash; the way in is its own flue, whose mouth stands alone in
// the chimney field (painted 5, like the kiln): gust down it and the wind comes up inside this kiln and
// blows the ash out of its door, far away (you hear it). Inside: shelf on shelf of glazed cups from the
// last firing, every one perfect, sea-green and honey, never taken out; the firing slate on the wall
// (LEAVE TILL MORNING, the same hand as the potter's); and in a crate by the door the kiln-hand's maul,
// put away for the morning: the SAGGAR MAUL (Bramble's). A purse on a shelf. `the_last_firing` plays as
// you come in (Ves and Bramble only react once they're inside, as with every secret). No monsters.
// (draft, 24 November 2026)
// Tile key (kilnTiles.js): #  outside   m / M  the kiln's brick wall top / face   :  brick floor

export const KW_LAST_FIRING = {
  id: 'kw_last_firing',
  name: 'THE LAST FIRING',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  indoors: true,
  music: 'kilnworks',
  ambience: 'ash_station',
  battleArea: 'ashroad_road',
  vesWell: true,

  tiles: [
    '##################',
    '######mMMMMm######',
    '####mMM::::MMm####',
    '###mM::::::::Mm###',
    '##mM::::::::::Mm##',
    '##m::::::::::::m##',
    '##m::::::::::::m##',
    '##m::::::::::::m##',
    '##m::::::::::::m##',
    '##m::::::::::::m##',
    '##mm::::::::::mm##',
    '###mm::::::::mm###',
    '####mmm::::mmm####',
    '######m:::mm######',
    '#######:::########',
  ],

  playerStart: { x: 8, y: 12 },

  doors: [
    { x: 7, y: 14, w: 3, h: 1, to: 'kw_bottle_kilns', spawn: { x: 22, y: 8 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_last_firing` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The cups, shelf on shelf round the wall.
    { sprite: 'kw_cup_shelf', x: 4, y: 4, text: 'cup_shelf' },
    { sprite: 'kw_cup_shelf', x: 8, y: 3, text: 'cup_shelf' },
    { sprite: 'kw_cup_shelf', x: 12, y: 4, text: 'cup_shelf' },
    { sprite: 'kw_cup_shelf', x: 3, y: 8, text: 'cup_shelf' },
    // The slate on the wall (on its post), and the kiln-hand's crate by the door.
    // (draft, 27 Nov 2026) Z on it plays `the_last_firing` the first time; after that, its own words.
    { sprite: 'kw_slate', x: 13, y: 8, text: 'last_slate', after: 'the_last_firing' },
    { sprite: 'kw_slate', x: 13, y: 8, text: 'last_slate', notice: true, playScene: 'the_last_firing', until: 'the_last_firing' },
    { sprite: 'kw_tool_crate', x: 11, y: 10, text: 'tool_crate', gives: 'saggar_maul', taken: { sprite: 'kw_tool_crate_empty', text: 'tool_crate_empty' } },
    { sprite: 'gold_pouch', x: 7, y: 5, text: 'firing_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'kw_saggars', x: 14, y: 6 },
  ],
  tileTexts: { '#': 'kw_bank', m: 'kw_kiln_wall', M: 'kw_kiln_wall', ':': 'kw_kiln_floor' },
};
