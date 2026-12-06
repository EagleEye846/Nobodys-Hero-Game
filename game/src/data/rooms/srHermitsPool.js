// THE HERMIT'S POOL: a round pool of slag in a ring of rock off the kettle's flank, quiet, and in the middle of
// it a great black scale propped on its edge, like a shell (the landmark). It is a shell: SHELLBACK lives in it, a
// huge old hermit crab, very rude about visitors. Come round the pool and it heaves up out of the slag
// (`the_shellback`, then the fight; spared, `shellback_spared`; beaten, `shellback_beaten`). OPTIONAL MIDBOSS.
// Nothing else to fight here.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_HERMITS_POOL = {
  id: 'sr_hermits_pool',
  name: "THE HERMIT'S POOL",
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

  tiles: [
    '################################',
    '############WWWWWWW#############',
    '########WWWW.......WWWW#########',
    '######WW...............WW#######',
    '####WW....~~~~~~.........WW#####',
    '###W....~~~~~~~~~~..,......W####',
    '###...,.~~~~~~~~~~..........####',
    '##W....~~~~~~~~~~~~.........W###',
    '##.....~~~~~~~~~~~~..........###',
    '##.....~~~~~~~~~~~~..........###',
    '##......~~~~~~~~~~...........###',
    '###.....~~~~~~~~~~..........#WWW',
    '###.......~~~~~~................',
    '####..................,.........',
    '######..,................#######',
    '########...............#########',
    '############.......#############',
    '################################',
  ],

  playerStart: { x: 30, y: 12 },

  doors: [
    { x: 31, y: 12, w: 1, h: 2, to: 'sr_the_kettle', spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [
    // (4 Dec 2026) Wall to wall: going round the top of the pool used to slip past it.
    { x: 22, y: 2, w: 1, h: 14, scene: 'the_shellback' },
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // Shellback in its scale in the pool (cast 'shell': the_shellback's actor takes over from it).
    { sprite: 'sr_shellback', x: 12, y: 8, text: 'shellback_scale', cast: 'shell', animation: 'shellback_ow_idle', speed: 0.45 },
    { sprite: 'lc_glow', x: 9, y: 6, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.45, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 15, y: 10, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.45, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 12, y: 4, walkable: true, flat: true, glow: [{ dy: -4, pool: 110, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'el_scale_b', x: 23, y: 4, text: 'pool_scales' },
    { sprite: 'el_skin_b', x: 5, y: 12, text: 'pool_skin' },
    { sprite: 'cl6_fireweed', x: 25, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 20, y: 14, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 4, y: 9, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'sr_pots', x: 20, y: 3, decor: true },
    { sprite: 'cl6_fireweed', x: 8, y: 3, walkable: true, decor: true },
    { sprite: 'el_glass', x: 9, y: 3, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 20, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 20, y: 6, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [

  ],
};
