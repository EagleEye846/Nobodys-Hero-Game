// THE QUIET BULB (the star detour, room 4 of 5): near the top the spire swells into a round room of glass, like
// a bubble in a bottle, and the wind goes quiet. A save crystal. No monsters, no puzzle. Through a pane gone
// clear (gh_bulb_window), the sky, and in it the kite, much closer now. the_quiet_bulb: Bramble and Ves go
// quiet. The way on is east (21,7), out on to the stair round the outside to the lip.
// (draft, 23 November 2026)
// Tile key (see src/overworld/tileset.js):
//   #  wall top (solid)   W  wall face (solid)
//   .  floor              ,  grass
export const GH_QUIET_BULB = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'gh_quiet_bulb',
  // The room's name, for the Room Editor.
  name: 'THE QUIET BULB',
  // The region it's in (see src/data/areas.js): names the title card you see
  // on arriving from another region, and picks the battle background.
  area: 'ashroad',
  // The song that plays here (a file in src/data/music/).
  music: null,
  // The sounds of the place, under the song (see AMBIENCES in src/audio/music.js).
  ambience: 'ash_station',
  // Indoors: the screen's edges darken, like the Ruins.
  indoors: true,
  // Lit only by what's lit in it (see src/overworld/lamplight.js).
  lamplight: { tint: '26, 58, 50' },
  // The weather over the room (see src/overworld/weather.js).
  weather: { kind: 'ash_warm', flakes: 0, haze: 0.15, gusts: 0, embers: 0.4, warm: 0.6, fall: 0.3 },
  titleArea: 'glass',
  tileLook: 'ember',
  battleArea: 'ashroad_cinders',
  vesWell: true,
  starPull: 0.9,

  tiles: [
    '######################',
    '########WWWWWW########',
    '######WW......WW######',
    '####WW..........WW####',
    '####..............####',
    '###................###',
    '###.......,........###',
    '##....................',
    '###.................##',
    '###.................##',
    '####..........,....###',
    '######............####',
    '########......########',
    '##########..##########',
    '##########..##########',
    '##########..##########',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 10, y: 14 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 10, y: 15, w: 2, h: 1, to: 'gh_choked_tube', spawn: { x: 13, y: 1 } },
    { x: 21, y: 7, w: 1, h: 1, to: 'gh_spire_lip', spawn: { x: 14, y: 20 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [],

  // Things you can press Z on. `text` names a section of this room's text file;
  // `npc` names a file in text/npcs/; `shop` a shop in src/data/shops.js; `save` a save point.
  textFile: 'interactions/glasshollow.txt',
  props: [
    { sprite: 'savepoint', x: 6, y: 9, save: true },
    { sprite: 'gh_bulb_window', x: 9, y: 3, text: 'bulb_window', until: 'the_quiet_bulb', notice: true, playScene: 'the_quiet_bulb' },
    { sprite: 'gh_bulb_window', x: 9, y: 3, text: 'bulb_window', after: 'the_quiet_bulb', playScene: 'bulb_look' },
    { sprite: 'gh_shards', x: 15, y: 10, text: 'glass_shards' },
    { sprite: 'gh_shard_b', x: 4, y: 6, text: 'glass_shards' },
    { sprite: 'gh_glass_crack', x: 12, y: 8, walkable: true, flat: true, decor: true },
    { sprite: 'lc_glow', x: 10, y: 4, walkable: true, glow: [{ dy: -4, pool: 110, strength: 0.25, flicker: 0.14, color: '191, 244, 255' }], flat: true },
    { sprite: 'travel_draft', x: 7, y: 9, animation: 'travel_draft', speed: 0.14, walkable: true, notice: true, travel: 'looking_glass' },
  ],

  // Words for tiles, shown when you press Z on them: `looks` for one spot,
  // `tileTexts` for every tile of a kind (by its letter). Both name sections
  // of the text file, like signs.
  looks: [],
  tileTexts: { '#': 'glass_wall', W: 'glass_wall', O: 'glass_lump', b: 'glass_shelf', B: 'glass_shelf', '/': 'tube_mouth', ',': 'glass_ash' },

  // Enemies wandering the room, by their file name in src/data/enemies/.
  // patrol is the leftmost and rightmost tile they walk between. `behaviour`
  // is how they move (see BEHAVIOURS in src/overworld/npc.js); hiding ones go
  // just above a tall pillar or statue, and `reach` is how many tiles away they
  // leap from.
  npcs: [],
};
