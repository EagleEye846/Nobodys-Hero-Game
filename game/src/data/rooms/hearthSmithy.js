// HETTIE'S FORGE: Hearth's smithy (Chapter 6, area 2), dug down into what was the cellar of the
// smith's house, a few steps below the street. A low brick forge whose coals are a hundred years
// old: the one fire in the land that never went out. The ash is swept back from the walls in neat
// drifts. Hettie Flint, the badger smith, at her anvil: five even blows, like sweeping a step.
// Her shop (`hearth_smithy`, src/data/shops.js) sells a little, and her TALK "The star sword" is
// where the Fallen Star's chapter 6 forging (+4) will be done once its shard exists (the star
// guardian isn't built: STAR_FORGINGS in src/data/fallenStar.js names her as the smith).
// The first time down the steps: smiths_lesson (she shows the hero the fire that never went out:
// the hero's CINDER branch opens, src/data/skills.js). PUZZLE-FREE, no monsters. (draft)
// Tile key (src/overworld/hearthTiles.js, hearth, indoors):
//   #  the dark under the rafters   h  a wall   o  old boards   b  the steps down from the street

export const HEARTH_SMITHY = {
  id: 'hearth_smithy',
  name: "HETTIE'S FORGE",
  area: 'hearth',
  // Hobnail's forge song (the hammer is the rhythm), for Hettie's too.
  music: 'forge',
  ambience: 'hearth',
  vesWell: true,
  indoors: true,

  tiles: [
    '####################',
    '###hhhhhhhhhhhhhh###',
    '##hhhhhhhhhhhhhhhh##',
    '#hooooooooooooooooh#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '##oooooooooooooooo##',
    '###oooooobbbbooo####',
    '########oooo########',
  ],

  playerStart: { x: 9, y: 11 },

  doors: [
    { x: 8, y: 12, w: 4, h: 1, to: 'hearth_swept_street', spawn: { x: 30, y: 6 } },
  ],

  // The lesson, the first time you're down the steps (row 10, just below the landing).
  cutscenes: [
    // (27 Nov 2026) Right across row 10 (x 2-17), so you can't step round its ends.
    { x: 2, y: 10, w: 16, h: 1, scene: 'smiths_lesson' },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    // The forge that never went out.
    { sprite: 'hd_forge', x: 8, y: 3, text: 'smithy_forge', animation: 'hd_forge', speed: 0.22, glow: [{ dy: -14, bloom: 26, strength: 0.6, flicker: 0.35, color: '255, 120, 40' }, { dy: 4, pool: 70, strength: 0.55, flicker: 0.3, color: '255, 110, 40' }] },
    // Hettie at her anvil: Z on her opens the shop.
    { sprite: 'hd_hettie_forge', x: 11, y: 4, shop: 'hearth_smithy', animation: 'hd_hettie_forge', speed: 0.3 },
    { sprite: 'hd_tool_rack', x: 3, y: 2, text: 'smithy_tools' },
    { sprite: 'hd_quench', x: 15, y: 4, text: 'smithy_quench' },
    { sprite: 'in_stool_mug', x: 6, y: 4, text: 'smithy_tea' },
    { sprite: 'al_salvage', x: 16, y: 8, text: 'smithy_scrap' },
    { sprite: 'al_barrel', x: 2, y: 6, text: 'smithy_coal' },
    // The ash, swept into neat drifts along the walls (flat).
    { sprite: 'hd_swept_drift', x: 2, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'hd_swept_drift', x: 14, y: 9, walkable: true, flat: true, decor: true },
  ],
  tileTexts: { h: 'smithy_wall' },

  // Nobody to fight in a smithy.
  npcs: [],
};
