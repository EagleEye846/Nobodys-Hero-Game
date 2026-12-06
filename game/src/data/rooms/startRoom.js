// THE RUINS: made in Ruins Studio (tools/).
// Tile key (see src/overworld/tileset.js):
//   #  wall top (solid)                         W  wall face (solid)
//   .  floor                                    r  rug
//   p  potted plant (solid)                     F  flower bed (solid)
//   D  doorway (walk through it; see `doors`)   S  statue (walk or hide behind) (solid)
export const START_ROOM = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ruins_entrance',
  // The room's name, for the Room Editor.
  name: 'CANDLEHOLLOW',
  // The region it's in (see src/data/areas.js): names the title card you see
  // on arriving from another region, and picks the battle background.
  area: 'ruins',
  // The song that plays here (a file in src/data/music/).
  music: 'ruins',

  tiles: [
    '##############################',
    '#WWWWWWWWWWWW##WWWWWWWWWDDWWW#',
    '#WWWWWWWWWWWW##WWWWWWWWWDDWWW#',
    '#............##........S.....#',
    '#.p..........##..FF.........p#',
    '#............##..............#',
    '#...rrrrrr...##..............#',
    '#...rrrrrr...##......pp......#',
    '#...rrrrrr...##..............#',
    '#...rrrrrr...................#',
    '#............................#',
    '#............##..............#',
    '#............##..............#',
    '#............##......pp......#',
    '#.............#..............#',
    '#.p..........##..............#',
    '#............##.............p#',
    '#............##..............#',
    '#............##..............#',
    '##############################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 6, y: 12 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 24, y: 1, w: 2, h: 2, to: 'lantern_hall', spawn: { x: 10, y: 14 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    { x: 3, y: 10, w: 6, h: 6, scene: 'meeting_the_keeper' },
  ],

  // Things you can press Z on. `text` names a section of this room's text file;
  // `npc` names a file in text/npcs/; `shop` a shop in src/data/shops.js; `save` a save point.
  textFile: 'interactions/the_ruins.txt',
  props: [
    { sprite: 'col_charm_sun', x: 1, y: 18, gives: 'charm_sun', taken: { gone: true }, walkable: true, flat: true },
    { sprite: 'sign', x: 6, y: 3, text: 'welcome_sign' },
    { sprite: 'sign', x: 21, y: 3, text: 'east_sign' },
    { sprite: 'merchant', x: 11, y: 5, shop: 'ruins_shop' },
    { sprite: 'savepoint', x: 3, y: 12, save: true },
    { sprite: 'keeper', x: 9, y: 15, npc: 'old_keeper', until: 'keeper_on_the_shoulder' },
    { sprite: 'r1_urn', x: 27, y: 5, text: 'r1_en_urn' },
    { sprite: 'r1_bench', x: 19, y: 3, text: 'r1_en_bench' },
    { sprite: 'r1_mouse', x: 8, y: 3, npc: 'r1_mouse', quest: [{ needs: ['has:r1_button'], take: 'r1_button', set: ['q_r1_button_asked', 'q_r1_button_done'], give: 'mouse_scarf', text: 'button_done' }, { needs: ['q_r1_button_done'], text: 'button_after' }, { needs: ['!q_r1_button_asked'], set: 'q_r1_button_asked', text: 'button_ask', append: true }] },
    { sprite: 'gold_pouch', x: 28, y: 18, text: 'r1_en_stash', walkable: true, gold: 12, taken: { sprite: 'gold_pouch_empty', text: 'r1_en_stash_gone' } },
    { sprite: 'c13_column_down', x: 15, y: 3, decor: true },
    { sprite: 'c13_rubble_ivy', x: 1, y: 3, decor: true },
    { sprite: 'c13_roots_up', x: 27, y: 3, decor: true },
    { sprite: 'c13_glowcaps', x: 11, y: 18, walkable: true, glow: [{ dy: -5, bloom: 10, strength: 0.35, flicker: 0.3, color: '154, 208, 240' }], decor: true },
    { sprite: 'c13_glowcaps', x: 28, y: 12, walkable: true, glow: [{ dy: -5, bloom: 10, strength: 0.35, flicker: 0.3, color: '154, 208, 240' }], decor: true },
    { sprite: 'c13_ivy_floor', x: 11, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'c13_hero_stand', x: 22, y: 3, text: 'c13_hero_stand' },
    { sprite: 'chest', x: 13, y: 14, text: 'niche_chest', gives: 'stonecutters_tally', taken: { sprite: 'chest_open', text: 'niche_chest_empty' } },
    { sprite: 'push_rock', x: 12, y: 14, text: 'niche_stone', rock: true },
    { sprite: 'drag_print', x: 12, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'drag_print', x: 12, y: 15, walkable: true, flat: true, decor: true },
  ],

  // Words for tiles, shown when you press Z on them: `looks` for one spot,
  // `tileTexts` for every tile of a kind (by its letter). Both name sections
  // of the text file, like signs.
  looks: [],
  tileTexts: {},

  // Enemies wandering the room, by their file name in src/data/enemies/.
  // patrol is the leftmost and rightmost tile they walk between. `behaviour`
  // is how they move (see BEHAVIOURS in src/overworld/npc.js); hiding ones go
  // just above a tall pillar or statue, and `reach` is how many tiles away they
  // leap from.
  npcs: [
    { art: 'dummy', enemy: 'dummy', x: 21, y: 11, patrol: [18, 24] },
  ],
};
