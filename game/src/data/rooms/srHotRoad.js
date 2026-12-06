// THE HOT ROAD: the old road climbing a warm cliff in zig-zags, up out of the slag country, and all the way up it
// little vents in the rock with pots set in them to fire, glazed every colour: somebody lives up there. Smoke
// from Slagside's kilns over the top. PUZZLE-FREE, nobody to fight: the last breath before the village.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_HOT_ROAD = {
  id: 'sr_hot_road',
  name: "THE HOT ROAD",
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
    '####################..:..#####',
    '###################W..::.#####',
    '##################W...::.#####',
    '#############WWWWW...:::.W####',
    '############W......::::...####',
    '###########W....::::.....#####',
    '##########W...::::...#########',
    '#########W...:::....##########',
    '########W...:::...############',
    '#W#####W...::....#############',
    'W.WWWWW...::,...##############',
    '.........::....###############',
    '.....,..::....################',
    ':::::::::....#################',
    '...........###################',
    '........######################',
    '###..#########################',
    '##############################',
  ],

  playerStart: { x: 1, y: 13 },

  doors: [
    { x: 0, y: 13, w: 1, h: 2, to: 'sr_ladle_bridge', spawn: { x: 38, y: 3 } },
    { x: 22, y: 0, w: 2, h: 1, to: 'ss_vent_lane', spawn: { x: 17, y: 20 } },
  ],

  cutscenes: [

  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // Up the warm cliff: little vents along the road with pots set in them to fire, Slagside's (the first sign of
    // anybody); smoke from the village up the top.
    { sprite: 'ss_vent_kiln', x: 18, y: 4, text: 'road_vent_pots', animation: 'ss_vent_kiln', speed: 0.4 },
    { sprite: 'ss_vent_kiln', x: 24, y: 5, text: 'road_vent_pots', animation: 'ss_vent_kiln', speed: 0.4 },
    { sprite: 'sr_pots', x: 12, y: 7, text: 'road_pots' },
    { sprite: 'sign', x: 10, y: 9, text: 'road_sign' },
    { sprite: 'cl6_fumarole', x: 6, y: 12, decor: true },
    { sprite: 'cl6_fumarole', x: 19, y: 6, decor: true },
    { sprite: 'cl6_fireweed', x: 3, y: 14, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 20, y: 3, walkable: true, decor: true },
    { sprite: 'lc_glow', x: 5, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 22, y: 2, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.3, flicker: 0.14, color: '255, 90, 30' }] },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'sr_pots', x: 4, y: 11, decor: true },
    { sprite: 'cl6_fireweed', x: 14, y: 4, walkable: true, decor: true },
    { sprite: 'el_glass', x: 15, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 15, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 14, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'el_ox_bones', x: 17, y: 7, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [

  ],
};
