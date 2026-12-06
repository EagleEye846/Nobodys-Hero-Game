// THE BELLOWS: a narrow gully that winds up north in two switchbacks, its floor split down the middle by a long
// crack that glows deep red (the landmark: it breathes). Off the split, VENTS cross the way, breathing up columns of
// heat you can't walk through. Face one and press Z: Ves gusts it down for a few seconds. (draft, 23 November 2026;
// the climb and the middle run made hard 30 November 2026)
//   THE LOW RUN: one vent right across it (the teach). Gust, walk through.
//   THE CLIMB: a one-tile lane up through hot ground, three vents across it. The first and third are one vent
//   (gusting the first holds both, briefly); the middle one breathes on its own. Gust as it is about to rest, and
//   run: wait for it on the first vent too long and the first comes up under you.
//   THE MIDDLE RUN: fire from the climb to the top run, the east vent breathing all the time (Ves holds it a
//   moment), the west one in and out. Gust the east one so you come to the west one as it rests, and run both.
//   (The east one surfaces again as a little vent at the fire's west edge, so the way back down works the same.)
//   Burn on the climb and you're back at its foot; burn on the middle run and you're back at the foot too.
// The side bay (a shelf and a purse, a peatstack keeping warm) now opens off the top run, not over the fire. A
// cinder adder on the top run, where the gully's too narrow to go round it.
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const EL_BELLOWS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_bellows',
  // The room's name, for the Room Editor.
  name: "THE BELLOWS",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.25, haze: 0.55, gusts: 0.4, embers: 2.2, warm: 1.5, fall: 0.7 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },
  // (draft, 30 Nov 2026) Burnt on the middle run (having last stood at its east end): back to the foot of the climb.
  sendBack: [{ from: [19, 10, 26, 12], to: [23, 18] }],

  tiles: [
    '############WW..##############',
    '#########WWW....##############',
    '########W.......##############',
    '######WW.....,..##############',
    '######..........##############',
    '######.........###############',
    '######........#WWWWW##########',
    '#####W..,...###..bBB##########',
    '#####...............##########',
    '#####.......WWWWWWWWWWWWWW####',
    '#####........+++.+++......W###',
    '######.......+++.+++.......###',
    '#######...//////////.......###',
    '####################WWWW./####',
    '#####################W+++/####',
    '######################.OO/####',
    '#####################W++O/####',
    '####################WOO.O/W###',
    '######WWWWW#########.......###',
    '####WW.....WWWWWWWWW.......###',
    'WWWW.......................###',
    '....,......................###',
    '.....,....../////////..#######',
    '######......##################',
    '##############################',
    '##############################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 21 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 21, w: 1, h: 2, to: 'el_glowing_flats', spawn: { x: 38, y: 13 } },
    { x: 14, y: 0, w: 2, h: 1, to: 'el_pims_hollow', spawn: { x: 13, y: 16 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (draft, 27 Nov 2026) Banter triggers are whole bands across the room (a line you cross), not a patch.
    // (draft) Chapter 6 banter, second batch (src/data/scenes/ch6Banter.js): optional, plays once.
    // (draft, 27 Nov 2026) `banter_gully_breathes` is optional now: Z on the prop it's about (props below).
    // (draft, 30 Nov 2026) At the top of the gully, the vents behind you: a small moment, once (src/data/scenes/ch6Moments.js).
    { x: 8, y: 2, w: 8, h: 1, scene: 'out_of_puff', until: 'pims_hollow' },
  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // (29 Nov 2026, Patrick: no save points in the ember lands) A save crystal near the way in.
    { sprite: 'savepoint', x: 6, y: 20, save: true },
    // The low run: one vent right across it (the teach).
    { sprite: 'el_vent', x: 16, y: 20, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'low' }, text: 'vent' },
    { sprite: 'el_vent', x: 16, y: 21, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'low' }, text: 'vent' },
    // (draft, 30 Nov 2026) THE CLIMB: one lane up through the fire, three vents across it. The first and the third are
    // one vent underneath (gust the first from the foot and both go down together, for a short while); the middle one
    // breathes on its own. Gust when the middle one is about to rest, and run.
    { sprite: 'el_vent', x: 23, y: 17, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'climb', hold: 2.2 }, text: 'vent' },
    { sprite: 'el_vent', x: 24, y: 13, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'climb', hold: 2.2 }, text: 'vent' },
    { sprite: 'el_vent', x: 22, y: 15, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pulse', cycle: [1.8, 1.4] }, text: 'vent' },
    // THE MIDDLE RUN (draft, 30 Nov 2026): fire wall to wall, two vents across it. The east one breathes all the time and
    // Ves holds it only a moment; the west one breathes in and out on its own. Gust the first so you reach the second
    // as it rests, and run both stretches of fire. Burnt anywhere up here: back to the foot of the climb (`sendBack`).
    { sprite: 'el_vent', x: 20, y: 10, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'twin_a', hold: 2.4 }, text: 'vent' },
    { sprite: 'el_vent', x: 20, y: 11, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'twin_a', hold: 2.4 }, text: 'vent' },
    // (The east one comes up again by the top run, a little vent at the fire's west edge: one vent underneath, so coming
    // back down the gully you gust it there and the far one goes down with it.)
    { sprite: 'el_vent', x: 12, y: 11, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'twin_a', hold: 2.4 }, text: 'vent' },
    { sprite: 'el_vent', x: 16, y: 10, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'twin_b', cycle: [2.0, 1.4] }, text: 'vent' },
    { sprite: 'el_vent', x: 16, y: 11, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'twin_b', cycle: [2.0, 1.4] }, text: 'vent' },
    // (draft, 23 Nov 2026) Blown up out of the ground by the vents and caught on a spur of rock east of the twin
    // vents: the third of Highflyer's lost bows (kite_bow_pinafore). Get past the vents to reach it.
    { sprite: 'gh_vent_bow', x: 25, y: 11, text: 'vent_bow', gives: 'kite_bow_pinafore', notice: true, animation: 'gh_vent_bow', speed: 0.18, taken: { gone: true } },
    // (draft, 28 Nov 2026) The kite's trail (src/data/scenes/kiteTrail.js): an old fire-watchers' sighting post at the
    // head of the gully. The first Z plays kite_clue_glint (through its ring, the kite over the glass needle), one of
    // the trail's four clues; after that, its own words.
    // (draft, 29 Nov 2026, Patrick) The kite's clues only turn up once Midge has told you about her kite (midges_kite).
    { sprite: 'gh_sight_post', x: 11, y: 2, text: 'sight_post', until: ['midges_kite', 'kite_clue_glint'] },
    { sprite: 'gh_sight_post', x: 11, y: 2, text: 'sight_post', notice: true, playScene: 'kite_clue_glint', after: 'midges_kite', until: 'kite_clue_glint' },
    { sprite: 'gh_sight_post', x: 11, y: 2, text: 'sight_post', after: 'kite_clue_glint' },
    // At the back of the bay.
    // (draft, 27 Nov 2026) A little smoking cone by the way in. Z on it the first time plays `banter_gully_breathes`.
    { sprite: 'cl6_fumarole', x: 9, y: 22, animation: 'cl6_fumarole', speed: 0.25, text: 'cl6_fumarole', after: 'banter_gully_breathes' },
    { sprite: 'cl6_fumarole', x: 9, y: 22, animation: 'cl6_fumarole', speed: 0.25, text: 'cl6_fumarole', notice: true, playScene: 'banter_gully_breathes', until: 'banter_gully_breathes' },
    { sprite: 'gold_pouch', x: 16, y: 7, text: 'bellows_pouch', gold: 100, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The split down the floor, glowing (lit from below).
    { sprite: 'lc_glow', x: 16, y: 22, walkable: true, flat: true, glow: [{ dy: -4, pool: 110, strength: 0.4, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 25, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.4, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 14, y: 12, walkable: true, flat: true, glow: [{ dy: -4, pool: 110, strength: 0.4, flicker: 0.14, color: '255, 70, 24' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // fireweed along the low run, black glass in the middle run's west pocket, basalt stubs in the top run's
    // corner; nothing on a vent or across the way.
    { sprite: 'cl6_fireweed', x: 9, y: 21, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 4, y: 21, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 8, y: 12, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 9, y: 2, decor: true },
    { sprite: 'cl6_fireweed', x: 7, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 22, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 24, y: 20, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'gully_split', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // A peatstack warming itself in the side bay (x 15-17, row 8; the bay opens off the top run now, 30 Nov 2026), and a cinder adder on the top run (x 6-9,
  // row 6), where the gully is narrow. No scenes here.
  npcs: [
    { enemy: 'scorched_peatstack', x: 16, y: 8, patrol: [15, 17], behaviour: 'patrol' },
    { enemy: 'scorched_cinder_adder', x: 7, y: 6, patrol: [6, 9], behaviour: 'patrol' },
  ],
};
