// THE KETTLE: a cinder cone you climb, its mouth at the top boiling over on a beat (the landmark). From the
// road along the bottom, up the east side, then west along the terrace that runs right round its flank, then up
// the west side to the high ledge under the mouth and east. (draft, harder 29 Nov 2026; the terrace made hard 30 Nov)
// THE BOIL (30 Nov 2026): the terrace is runnels from end to end, three stretches with fallen boulders to weave
// round, and the kettle boils over down each in turn, east to west, a walk's pace apart. Go the moment the first
// has run and follow the boil down at a walk: stop for half a second, or run ahead into the stretch still running,
// and it catches you, and you're back at the foot of the climb (and a little burnt).
// THE HIGH LEDGE (29 Nov 2026):
//   1. a vent that breathes on its own: go when it's down;
//   2. a band of hot ground straight after it: RUN it, to the one safe step before the second vent;
//   3. the second vent never stops and Ves holds it only a moment, and straight behind it a spout spills across
//      the ledge on a quicker beat than the terrace's. Gust the vent just as the spout has run, and walk both.
//   Too early and the spout catches you, too late and the vent comes up under you: either throws you right back to
//   where the ledge starts (30 Nov: `sendBack`), and you try the beat again.
// The terrace's west end goes round to the hermit's pool (optional, Shellback).
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_THE_KETTLE = {
  id: 'sr_the_kettle',
  name: "THE KETTLE",
  area: 'ashroad',
  titleArea: 'slag',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the Slag Rivers have no song of their own yet (the plan wants hand drums and a
  // ticking heat; see notes/docs/ch6-slag-build-2026-11-24.md).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.15, haze: 0.5, gusts: 0.3, embers: 2.6, warm: 1.8, fall: 0.6 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '96, 32, 12' },
  // (draft, 30 Nov 2026) THE BOIL. The terrace (rows 10-11) is runnels from end to end now, no dry rock between:
  // three stretches, east to west, each running in its turn a little after the one before, so the boil sweeps
  // down the terrace at about a walk. Follow it: go the moment the first has run, keep walking, round the fallen
  // boulders, and never stop. Stop, or run ahead into the one still running, and you're caught (thrown back to
  // the foot of the climb, `sendBack`). The spout over the high ledge, by the way out, is quicker than the
  // terrace's, and right behind the second vent, so the one gust has to be timed to its beat (see the header).
  spills: [
    { box: [21, 10, 26, 11], every: 5, warn: 1, lasts: 1.9, phase: 0 },
    { box: [14, 10, 20, 11], every: 5, warn: 1, lasts: 1.9, phase: 4.4 },
    { box: [6, 10, 13, 11], every: 5, warn: 1, lasts: 1.9, phase: 2 },
    { box: [30, 4, 31, 5], every: 4.6, warn: 1.2, lasts: 2.4, phase: 1 },
  ],
  // (draft, 30 Nov 2026) Caught on the terrace: back down to the foot of the climb. Burnt on the high ledge (the
  // vents, the hot band, the spout): back to where the ledge starts, under the mouth.
  sendBack: [
    { from: [5, 10, 30, 11], to: [28, 18], hurt: 0.05 },
    { from: [14, 4, 33, 5], to: [6, 5] },
  ],

  tiles: [
    '##################################',
    '############WWWWWWWW##############',
    '##########WW,......,WW############',
    '#######WWW...........WWWWWWWWW~~##',
    '###W...................++++.......',
    '###....................++++.......',
    '###...WWWWW~~WWWW~~WWWWW~~WWWWWW##',
    '###...#####~~####~~#####~~########',
    '###...#####~~####~~#####~~########',
    '###...WWWWW~~WWWW~~WWWWW~~WWWWWW##',
    '.........O......O.....O........###',
    '......O......O.....O...........###',
    '#####WWWWWW~~WWWW~~WWWWW~~W...####',
    '###########~~####~~#####~~#...####',
    '###########~~~~~~~~~~~~~~~W...####',
    '#########~~~~~~~~~~~~~~~~~W...####',
    '########W~~~~~~~~~~~~~~~~~W...####',
    '#####WWW~~~~~~~~~~~~~~~~~~....####',
    '####.....~~~~~~~~~~~~~~~~.....####',
    '..............................####',
    '.............................#####',
    '#####......,.........,....########',
    '##################################',
    '##################################',
  ],

  playerStart: { x: 1, y: 19 },

  doors: [
    { x: 0, y: 19, w: 1, h: 2, to: 'sr_thin_crust', spawn: { x: 32, y: 10 } },
    // Round the flank to the hermit's pool (optional).
    { x: 0, y: 10, w: 1, h: 2, to: 'sr_hermits_pool', spawn: { x: 30, y: 12 } },
    { x: 33, y: 4, w: 1, h: 2, to: 'sr_ladle_bridge', spawn: { x: 1, y: 16 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_kettle` is optional now: Z on the tin sign at the foot of the climb (props below).
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // The kettle's mouth at the top of the cone, boiling over on a beat down three runnels (slagRivers.js `spills`).
    // (draft, 27 Nov 2026) A tin sign at the foot of the climb, saying what the runnels do. Z on it the first time plays
    // `the_kettle`; after that, its own words. On the path's east side, so x 27-28 stay open.
    { sprite: 'sr_tin_sign', x: 29, y: 15, text: 'kettle_sign', after: 'the_kettle' },
    { sprite: 'sr_tin_sign', x: 29, y: 15, text: 'kettle_sign', notice: true, playScene: 'the_kettle', until: 'the_kettle' },
    { sprite: 'sr_kettle_mouth', x: 14, y: 3, text: 'kettle_mouth', animation: 'sr_kettle_mouth', speed: 0.25 },
    // Two vents on the high ledge (emberLands.js): the first breathes on its own, the second (two wide) never stops and
    // holds only a short while. Between them a band of hot ground (run it); behind the second, the spout.
    { sprite: 'el_vent', x: 21, y: 4, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'k1', cycle: [2.4, 2.0] }, text: 'vent' },
    { sprite: 'el_vent', x: 21, y: 5, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'k1', cycle: [2.4, 2.0] }, text: 'vent' },
    { sprite: 'el_vent', x: 28, y: 4, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'k2', hold: 2.6 }, text: 'vent' },
    { sprite: 'el_vent', x: 28, y: 5, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'k2', hold: 2.6 }, text: 'vent' },
    { sprite: 'el_vent', x: 29, y: 4, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'k2', hold: 2.6 }, text: 'vent' },
    { sprite: 'el_vent', x: 29, y: 5, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'k2', hold: 2.6 }, text: 'vent' },
    { sprite: 'gold_pouch', x: 4, y: 18, text: 'kettle_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'lc_glow', x: 15, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 160, strength: 0.45, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 15, y: 2, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 12, y: 7, walkable: true, flat: true, glow: [{ dy: -4, pool: 80, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 18, y: 7, walkable: true, flat: true, glow: [{ dy: -4, pool: 80, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 25, y: 7, walkable: true, flat: true, glow: [{ dy: -4, pool: 80, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'cl6_fumarole', x: 8, y: 5, decor: true },
    { sprite: 'cl6_fireweed', x: 29, y: 20, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 30, y: 12, decor: true },
    { sprite: 'cl6_fireweed_b', x: 2, y: 11, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fireweed', x: 25, y: 20, walkable: true, decor: true },
    { sprite: 'el_glass', x: 26, y: 20, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 23, y: 10, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'slagheap', x: 14, y: 21, patrol: [8, 20], behaviour: 'patrol' },
  ],
};
