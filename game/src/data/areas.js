// The big regions of the world. Each room says which one it's in (`area`).
// A region's name shows on a title card when you walk into it from another
// region (or load a save there), not on every room. Its battles use the
// backdrop of the same name in src/battle/backdrops.js.
export const AREA_NAMES = {
  ruins: 'CANDLEHOLLOW',
  // Chapter 2: the great ruined stair up the mountain, past the Ruins' door.
  stair: 'THE LONG STAIR',
  // The spire above the stair: climbs round its outside, caves through its inside.
  vigil: 'MOUNT VIGIL',
  // The village on the spire's shoulder, waiting for the Hero.
  rest: "HERALDS' REST",
  // Chapter 3: the scarlet forest below the clouds, on the mountain's far side.
  pinefall: 'THE PINEFALL',
  // Below the Long Drop: the old, quiet wood where the beast lives.
  hushwood: 'THE HUSHWOOD',
  // The woodcutters' old village at the bottom of the Hushwood, empty for fifty years.
  hollin: 'HOLLIN',
  // Under Hollin's well: the village's brick cistern and culverts, built down
  // onto the old city's great stone water-conduit, which carries the
  // mountain's water on under the wood to where it breaks out into the marsh.
  drains: 'THE OLD DRAINS',
  // Where the conduit's broken mouth spills out under the trees: a flat grey
  // fen of reeds and mist, with old lanterns on poles marking the one safe
  // path. Where Ves came down.
  marsh: 'THE LANTERN MARSH',
  // Past the fen: the long valley, and in it the half-sunk city the prophecy
  // was meant to end in.
  valley: 'THE HOLLOW VALLEY',
  // The living town built inside the old city's biggest hall, by the people
  // who stopped waiting for the Hero.
  lasthome: 'LASTHOME',
  // Chapter 4: the sunny fields just past the Hero's Gate. Buttercups, a
  // brook, a lemonade stand. Everything is perfectly fine up here.
  sunnyside: 'SUNNYSIDE',
  // The bright crystal caves at the top of the buried kingdom: glowing moss,
  // great mushrooms, crystals in every colour, lit by their own light.
  glimmer: 'THE GLIMMERING',
  // The creature folk's town, built inside an old buried human city: carved
  // stone patched with creature-made wood, glow-worm lamps, and the Sunstone
  // shining from above.
  belowtown: 'BELOWTOWN',
  // Chapter 4: the creature folk's mines below Belowtown. Timber-propped
  // tunnels, plank walks and trestles, spoil heaps and dim old lamps.
  diggings: 'THE DIGGINGS',
  // A vast black lake under the mountain: pale stone shores, islands, glowing
  // reeds, and a sunken old hall standing in the water.
  stillwater: 'THE STILLWATER',
  // The bottom of everything. Black rock, very old, and mostly dark: you see
  // only as far as your light reaches.
  deep: 'THE DEEP',
  // Chapter 5: the coast. Gullrest is the sunny beach; from the Wrack Shore on
  // the green storm sits over everything (src/overworld/coastTiles.js).
  gullrest: 'GULLREST',
  wrack: 'THE WRACK SHORE',
  saltcombe: 'SALTCOMBE',
  lanes: 'THE SUNKEN LANES',
  wreck: 'THE WRECK YARD',
  // The brig Fair Return, lying on the yard's bar (src/data/rooms/ship*.js).
  ghostship: 'THE FAIR RETURN',
  merrow: 'MERROW',
  soundings: 'THE SOUNDINGS',
  isles: 'THE BEACON ISLES',
  haddock_light: "HADDOCK'S LIGHT",
  reach: 'THE STORM REACH',
  lastlight: 'THE LAST LIGHT',
  // Chapter 6: the ash wastes. The Ash Road runs up off the bare seabed, through
  // the burnt land, to the gate of a town buried in ash (src/overworld/ashTiles.js).
  ashroad: 'THE ASH ROAD',
  // (draft) The six old camps (area 4 of chapter 6): drawn and lit as the Ash Road
  // (`area: 'ashroad'`), with its own title card (`titleArea: 'camps'`). The six never met, so
  // it's not one "last camp" any more (23 Nov 2026).
  camps: 'THE OLD CAMPS',
  // (draft) The buried woods and fields (area 3 of chapter 6): drawn and lit as the Ash Road
  // (`area: 'ashroad'`), with its own title card (`titleArea: 'ashwoods'`).
  ashwoods: 'THE BURIED WOODS',
  // (draft, 23 Nov 2026) The ember lands and the cave (area 5 of chapter 6): drawn and lit as the Ash Road
  // (`area: 'ashroad'`) with their own look (`tileLook: 'ember'`, emberTiles.js) and title card (`titleArea: 'embers'`).
  embers: 'THE EMBER LANDS',
  // (draft, 24 Nov 2026) The grey river valley under the camps (area 6 of chapter 6): Ash Road rooms (`area: 'ashroad'`),
  // drawn as the river (rooms rv_*, src/overworld/ashwaterTiles.js), with their own title card (`titleArea: 'ashwater'`).
  ashwater: 'THE ASHWATER',
  // (draft, 24 Nov 2026) The Kilnworks (area 8 of chapter 6): Ash Road rooms (`area: 'ashroad'`) with their own
  // look (`tileLook: 'kiln'`, kilnTiles.js) and title card (`titleArea: 'kilnworks'`).
  // (draft, 25 Nov 2026) Cinderford (area 7 of chapter 6), the old market town on the ford, empty: Ash Road rooms
  // (`area: 'ashroad'`) drawn in black stone (`tileLook: 'cinder'`, cinderTiles.js), title card `titleArea: 'cinderford'`.
  cinderford: 'CINDERFORD',
  kilnworks: 'THE KILNWORKS',
  // (draft, 24 Nov 2026) The High Downs (area 9 of chapter 6) and the Watch on its highest down (9a, the hub):
  // Ash Road rooms (`area: 'ashroad'`; the Watch's rooms indoors are Hearth's look) drawn as chalk and turf
  // (`tileLook: 'downs'`, downsTiles.js), with their own title cards (`titleArea: 'downs'` / 'watch').
  downs: 'THE HIGH DOWNS',
  watch: 'THE WATCH',
  // (draft, 24 Nov 2026) The Flint Pits (area 10 of chapter 6), the old mines under the downs: Ash Road rooms
  // (`area: 'ashroad'`) drawn as chalk galleries (`tileLook: 'flint'`, flintTiles.js), dark (flintPits.js),
  // with their own title card (`titleArea: 'flintpits'`).
  flintpits: 'THE FLINT PITS',
  // (draft, 24 Nov 2026) The Breathing Hills (area 12 of chapter 6): ember-lands rooms (`area: 'ashroad'`,
  // `tileLook: 'ember'`) between Slagside and the wind bridge, with their own title card (`titleArea: 'hills'`).
  hills: 'THE BREATHING HILLS',
  // (draft, 24 Nov 2026) The Slag Rivers (area 11 of chapter 6) and Slagside, the potters' village (11a): ember-lands
  // rooms (`area: 'ashroad'`, `tileLook: 'ember'`; the slag drawn by slagTiles.js) past Pim's hollow, with their own
  // title cards (`titleArea: 'slag'` / 'slagside').
  slag: 'THE SLAG RIVERS',
  slagside: 'SLAGSIDE',
  // (draft, 23 Nov 2026) Chapter 6's star detour: the glass hollow where the star came down, and its spire
  // (rooms gh_*: ember-lands rooms drawn as glass, src/overworld/glassTiles.js).
  glass: 'THE GLASS HOLLOW',
  // (draft, 22 Nov 2026) The town at the end of the Ash Road, buried to its eaves, its streets dug out
  // like trenches by the folk who wouldn't leave (src/overworld/hearthTiles.js).
  hearth: 'HEARTH',
  // (draft, 5 Dec 2026) Chapter 7, area 1: the road down out of the ash into the blossom valley, drawn as the valley
  // (`tileLook: 'blossom'`, src/overworld/blossomTiles.js), petals falling (petalWeather.js), Mount Tsuki behind it all.
  // (draft, 7 Dec 2026) Chapter 7, area 2: the valley town, its river and bridges, the shrine steps and the dojo above
  // it (blossom valley rooms with `town: 'petalford'`, src/overworld/petalfordTiles.js).
  // (draft, 7 Dec 2026) Chapter 7, area 3: rice paddies stepping up the valley side, channels, knockers, mills
  // (blossom valley rooms with `town: 'paddy'`, src/overworld/paddyTiles.js).
  // (draft, 6 Dec 2026) Chapter 7, area 4: the river at the top of the valley, the tea house on stilts, the ferry
  // (blossom valley rooms with `town: 'river'`, src/overworld/riverTiles.js).
  // (draft, 6 Dec 2026) Chapter 7, area 5: the foot of the temple steps and the old temple gate, the Gate Twins'
  // (blossom valley rooms with `town: 'petalford'` for the stone steps and flagstones).
  // (draft, 8 Dec 2026) Chapter 7, area 6: stone steps up through old cedars and blossom, the pagoda, the moss garden,
  // the bell house on the ridge (blossom valley rooms with `town: 'temple'`; the pagoda inside `town: 'pagoda'`:
  // src/overworld/templeWoodsTiles.js).
  // (draft, 11 Dec 2026) Chapter 7, area 7: the temple courtyard and its wish board, the painted hall and the Screen
  // Tiger, the bell house at evening (sh_1..sh_3; outdoors `town: 'temple'`, the hall `town: 'pagoda'` indoors).
  // (draft, 11 Dec 2026) Chapter 7, area 9 (act two): the River Road out of the valley to the coast (rr_). The name is
  // here for its monsters' journal page. (11 Dec 2026) rr_1 the first ride and rr_2 the orchards are built.
  // (draft, 12 Dec 2026) Chapter 7, area 10: Cherrywick's moat, canals, quay and sea wall (mt_). Area song 'moat',
  // fight song 'moatBattle'.
  // (draft, 12 Dec 2026) The Moat's secret: the flooded cellars under the town wall, in through mt_11's grate (mc_).
  // Area song 'cellars', fight song 'cellarsBattle' (battleScene.js AREA_SONGS).
  // (draft, 13 Dec 2026) Chapter 7, area 11: Cherrywick, the castle town inside the white walls (ww_). Area song
  // 'whitewall'; no monsters, so no fight song.
  // (draft, 15 Dec 2026) Festival Night, for the shake's monsters' journal page (the rooms themselves are Cherrywick's).
  festival: 'FESTIVAL NIGHT',
  // (draft, 15 Dec 2026) Chapter 7, area 13: the castle's walls and grounds after the shake (cw_), the small hours of
  // the festival night, frozen. Area song for now the festival garden's ("Rime on the Slates", `castleWalls`, planned).
  castlewalls: 'THE CASTLE WALLS',
};

// Regions out under the open sky: no dark vignette around the screen's edges
// (a room can ask for one back with `indoors: true`).
export const OUTDOOR_AREAS = new Set(['stair', 'vigil', 'rest', 'pinefall', 'hushwood', 'hollin', 'marsh', 'valley', 'sunnyside', 'gullrest', 'petalroad', 'petalford', 'paddysteps', 'ferryriver', 'templegate', 'templewoods', 'screenhall', 'riverroad', 'moat', 'whitewall', 'castlewalls']);

// Chapter 5's storm coast, lightest storm first. The green storm is worked out
// per area in lamplight.js (AREA_AMBIENT) and atmosphere.js (rain, lightning).
// They are lamplit rather than "outdoors": the storm hides the sun, so the
// time of day doesn't change them, and their lamps keep warm pools of light.
export const STORM_AREAS = ['wrack', 'saltcombe', 'lanes', 'wreck', 'ghostship', 'merrow', 'soundings', 'isles', 'haddock_light', 'reach', 'lastlight'];

// Regions lit by their own lamps and fires (see src/overworld/lamplight.js):
// outdoors the night comes down deeper and every lamp and lit window keeps a
// warm pool of light; indoors the rooms are lit by their hearths and candles.
// A room can choose for itself with `lamplight: true` or `false`.
// (The Glimmering is lamplit so its crystals and mushrooms glow, in a soft
// violet shade rather than the usual ember brown.)
export const LAMPLIT_AREAS = new Set(['rest', 'lasthome', 'belowtown', 'glimmer', 'diggings', 'stillwater', ...STORM_AREAS, 'ashroad', 'hearth']);
