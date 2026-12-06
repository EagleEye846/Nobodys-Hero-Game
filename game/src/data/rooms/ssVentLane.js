// THE VENT LANE: Slagside's street, up a warm cliff in steps: a main lane, the steps, and an upper lane that
// runs out east. Potters' houses built into the rock, roofs glazed in every colour, the first real colour for a
// long way; pots firing in a row of vents along the lane (the landmark). Mother Ochre's stall at the foot of the
// steps (`ochre_stall`: gear). The salamander potters about their work, their children (who think Bramble is the
// best thing that ever happened). `slagside_hello` as you come up off the hot road. No monsters.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SS_VENT_LANE = {
  id: 'ss_vent_lane',
  name: "THE VENT LANE",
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
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '##WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
    '##...............::.................',
    '##.........,.....:::::::::::::::::::',
    '###..............::...............#.',
    '#######.######.#.::..#######..######',
    '#WWWWWWWWWWWWW...::...WWWWWWWWWWWW##',
    '#................::..............W##',
    '##...............::........,......##',
    '#.::::::::::::::::::::::::::::::::##',
    '#....,...........::...............##',
    '###..............::...........,..###',
    '######..#######..::..###...#########',
    '###############..::..###############',
    '###############..::..###############',
    '###############..::..###############',
    '###############..::..###############',
    '###############..::..###############',
  ],

  playerStart: { x: 17, y: 20 },

  doors: [
    { x: 17, y: 21, w: 2, h: 1, to: 'sr_hot_road', spawn: { x: 22, y: 1 } },
    // The Glaze House's door, and the cellar's.
    { x: 4, y: 6, w: 1, h: 1, to: 'ss_glaze_house', spawn: { x: 10, y: 11 } },
    { x: 30, y: 11, w: 1, h: 1, to: 'ss_cool_cellar', spawn: { x: 9, y: 9 } },
    { x: 35, y: 6, w: 1, h: 2, to: 'ss_kiln_terrace', spawn: { x: 1, y: 9 } },
  ],

  cutscenes: [
    { x: 15, y: 17, w: 6, h: 1, scene: 'slagside_hello' },
  ],

  textFile: 'interactions/slagside.txt',
  props: [
    // The houses, built into the cliff, roofs of glazed tile in rows of colour. The inn (the Glaze House) on the
    // upper lane's west end; the cellar door in the house at the east end of the main lane.
    { sprite: 'ss_house', x: 3, y: 5, text: 'glaze_house_front' },
    { sprite: 'ss_house_b', x: 9, y: 5, text: 'potter_house' },
    { sprite: 'ss_house_c', x: 22, y: 10, text: 'potter_house' },
    { sprite: 'ss_house', x: 29, y: 10, text: 'cellar_front' },
    // Pots firing in a row of vents along the main lane (the landmark).
    { sprite: 'ss_vent_kiln', x: 6, y: 11, text: 'vent_pots', animation: 'ss_vent_kiln', speed: 0.4 },
    { sprite: 'ss_vent_kiln', x: 9, y: 11, text: 'vent_pots', animation: 'ss_vent_kiln', speed: 0.45 },
    { sprite: 'ss_vent_kiln', x: 12, y: 11, text: 'vent_pots', animation: 'ss_vent_kiln', speed: 0.38 },
    { sprite: 'ss_vent_kiln', x: 25, y: 15, text: 'vent_pots', animation: 'ss_vent_kiln', speed: 0.42 },
    { sprite: 'sr_pots', x: 2, y: 12, text: 'lane_pots' },
    { sprite: 'sr_pots_b', x: 32, y: 14, text: 'lane_pots' },
    // Mother Ochre's stall at the foot of the steps.
    { sprite: 'ss_ochre', x: 10, y: 14, shop: 'ochre_stall', animation: 'ss_ochre', speed: 0.45 },
    { sprite: 'ss_stall', x: 9, y: 15, shop: 'ochre_stall' },
    // The folk.
    { sprite: 'ss_potter', x: 23, y: 12, npc: 'ss_umber', animation: 'ss_potter', speed: 0.5 },
    { sprite: 'ss_child', x: 20, y: 14, npc: 'ss_children', animation: 'ss_child', speed: 0.35 },
    { sprite: 'ss_child', x: 21, y: 15, npc: 'ss_children', animation: 'ss_child', speed: 0.4 },
    { sprite: 'ss_potter', x: 28, y: 7, npc: 'ss_lane_potter', animation: 'ss_potter', speed: 0.55 },
    { sprite: 'lc_glow', x: 9, y: 12, walkable: true, flat: true, glow: [{ dy: -4, pool: 100, strength: 0.35, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 25, y: 16, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.3, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 17, y: 19, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.3, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'cl6_washing', x: 14, y: 6, decor: true },
    { sprite: 'cl6_cat_loaf', x: 30, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 33, y: 12, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_obsidian', x: 19, y: 6, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 24, y: 6, decor: true },
    { sprite: 'cl6_fireweed_b', x: 16, y: 15, walkable: true, decor: true },
    { sprite: 'el_glass', x: 17, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 6, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 5, y: 15, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'ss_rock', W: 'ss_rock', ',': 'ss_clinker', ':': 'ss_lane' },

  npcs: [

  ],
};
