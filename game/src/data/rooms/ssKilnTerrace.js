// THE KILN TERRACE: an open terrace over the slag, the village's big communal kiln on it, a beehive of brick over
// the biggest vent (the landmark). The potters at work: the wheel, the racks, the saggars. A glaze table with
// every colour on it: paint a plate if you like (`the_glaze_game`), and it's hung in the Glaze House after.
// PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SS_KILN_TERRACE = {
  id: 'ss_kiln_terrace',
  name: "THE KILN TERRACE",
  area: 'ashroad',
  titleArea: 'slagside',
  tileLook: 'ember',
  // (draft) Hearth's street song for now: the plan wants Slagside's own, a busy band with marimba and clapping.
  music: 'hearth',
  ambience: 'ash_station',
  weather: { kind: 'ash_warm', flakes: 0.08, haze: 0.3, gusts: 0.2, embers: 1.4, warm: 1.4, fall: 0.4 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit warm, from the kilns and the vents.
  lamplight: { tint: '110, 50, 18' },

  tiles: [
    '################################',
    '########WWWWWWWWWWWWWWWW########',
    '######WW................WW######',
    '####WW....................WW####',
    '###W........................W###',
    '##..........................,.##',
    '##.............................#',
    '##..,..........................#',
    '##.............................#',
    '................................',
    '................................',
    '##.............,...............#',
    '##.............................#',
    '###..........................###',
    '####~~~~~~~~~~~~~~~~~~~~~~~~####',
    '###~~~~~~~~~~~~~~~~~~~~~~~~~~###',
    '####~~~~~~~~~~~~~~~~~~~~~~~~####',
    '################################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'ss_vent_lane', spawn: { x: 34, y: 6 } },
    { x: 31, y: 9, w: 1, h: 2, to: 'ss_far_ledge', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
    // (draft, 29 Nov 2026) Ferris by the wheel, sitting for his statue (src/data/scenes/ferrisOnTheRoad.js).
    { x: 5, y: 2, w: 1, h: 12, scene: 'ferris_sits_for_his_statue' },

  ],

  textFile: 'interactions/slagside.txt',
  props: [
    // The big communal kiln over the biggest vent (the landmark), the potters at work round it.
    { sprite: 'ss_big_kiln', x: 13, y: 5, text: 'big_kiln', animation: 'ss_big_kiln', speed: 0.4 },
    { sprite: 'ss_potter', x: 10, y: 7, npc: 'ss_kiln_potter', animation: 'ss_potter', speed: 0.5 },
    { sprite: 'ss_potter', x: 19, y: 8, npc: 'ss_wheel_potter', animation: 'ss_potter', speed: 0.6 },
    { sprite: 'kw_wheel', x: 20, y: 9, text: 'terrace_wheel' },
    // (4 Dec 2026) Ferris already posing by the wheel when you come in, so he doesn't pop in with the scene (its
    // actor `plays: 'tatter'` takes over from him).
    { sprite: 'hd_tatter_proud', x: 17, y: 9, cast: 'tatter', animation: 'hd_tatter_proud', speed: 0.3, decor: true, until: 'ferris_sits_for_his_statue' },
    { sprite: 'kw_pot_rack', x: 6, y: 4, text: 'terrace_rack' },
    { sprite: 'kw_saggars_low', x: 25, y: 5, text: 'terrace_saggars' },
    // The glaze table: paint a plate (optional; it hangs in the Glaze House after: the_glaze_game).
    { sprite: 'ss_glaze_table', x: 23, y: 11, text: 'glaze_table', playScene: 'the_glaze_game', notice: true },
    { sprite: 'sr_pots', x: 4, y: 11, text: 'terrace_pots' },
    { sprite: 'sr_pots_b', x: 28, y: 12, text: 'terrace_pots' },
    { sprite: 'lc_glow', x: 10, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 22, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 15, y: 6, walkable: true, flat: true, glow: [{ dy: -4, pool: 110, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'cl6_cat', x: 27, y: 8, walkable: true, decor: true },
    { sprite: 'cl6_washing', x: 8, y: 3, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fumarole', x: 15, y: 2, decor: true },
    { sprite: 'sr_pots_b', x: 22, y: 2, decor: true },
    { sprite: 'cl6_fireweed_b', x: 13, y: 13, walkable: true, decor: true },
    { sprite: 'el_glass', x: 12, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 22, y: 5, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'ss_rock', W: 'ss_rock', ',': 'ss_clinker' },

  npcs: [

  ],
};
