// THE FAR LEDGE: Slagside's east end, a ledge with a view east over the low black hills, which breathe. The old
// salamanders sit on their bench and listen to them. "Don't go up there when it's breathing. Go between." (the
// teach line for the hills). Ferris's pot, broken, his note under it: A MINOR SETBACK. The last word before the
// hills: whatever you've left undone in this land, do it now. The way on to the Breathing Hills.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SS_FAR_LEDGE = {
  id: 'ss_far_ledge',
  name: "THE FAR LEDGE",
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
    '##############################',
    '##############################',
    '######WWWWWWWWWWWWWWWW########',
    '####WW................WWWW####',
    '###W......................W###',
    '##..........................##',
    '##.....,...................W.#',
    '##............................',
    '..............................',
    '..............................',
    '##..........,.................',
    '##...........................#',
    '###.........................##',
    '####~~~~~~~~~~~~~~~~~~~~~~~###',
    '###~~~~~~~~~~~~~~~~~~~~~~~~###',
    '##############################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'ss_kiln_terrace', spawn: { x: 30, y: 9 } },
    // On to the Breathing Hills (bh_first_breath).
    { x: 29, y: 7, w: 1, h: 4, to: 'bh_first_breath', spawn: { x: 1, y: 9 } },
  ],

  cutscenes: [
    // (draft, 4 Dec 2026) Plays as you come in: it sets the scene for the hills ahead, so it isn't optional.
    { x: 5, y: 4, w: 1, h: 9, scene: 'the_far_ledge' },
  ],

  textFile: 'interactions/slagside.txt',
  props: [
    // The old ones on their bench at the edge, looking east at the hills, listening.
    { sprite: 'ss_bench', x: 13, y: 11, text: 'elders_bench' },
    { sprite: 'ss_elder', x: 13, y: 10, npc: 'ss_elder_cinnabar', animation: 'ss_elder', speed: 0.6 },
    { sprite: 'ss_elder', x: 14, y: 10, npc: 'ss_elder_sienna', animation: 'ss_elder', speed: 0.65 },
    // Ferris's pot (Slagside sold him one): on the ledge, broken in two, his note under it.
    { sprite: 'ss_ferris_pot', x: 22, y: 11, text: 'ferris_pot', notice: true },
    { sprite: 'sr_pots', x: 4, y: 4, text: 'ledge_pots' },
    { sprite: 'lc_glow', x: 10, y: 14, walkable: true, flat: true, glow: [{ dy: -4, pool: 110, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 22, y: 14, walkable: true, flat: true, glow: [{ dy: -4, pool: 110, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'cl6_fireweed', x: 25, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 5, y: 12, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fumarole', x: 19, y: 3, decor: true },
    { sprite: 'sr_stump_b', x: 9, y: 3, decor: true },
    { sprite: 'cl6_fireweed', x: 20, y: 3, walkable: true, decor: true },
    { sprite: 'el_glass', x: 19, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 23, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 23, y: 8, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'ss_rock', W: 'ss_rock', ',': 'ss_clinker' },

  npcs: [

  ],
};
