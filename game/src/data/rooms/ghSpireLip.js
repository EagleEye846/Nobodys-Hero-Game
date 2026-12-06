// THE LIP (the star detour, room 5 of 5): the top of the spire, open to the sky for the first time in the
// chapter. A ring of glass round the tube's mouth (the hole in the middle, '/', the fire far down, the hot
// wind roaring up out of it), and the smoke layer just below. Far above, riding the hot wind, the KITE.
// the_lip the first time (Bramble sees it has a face). With Gran-gran's reel and all three bows
// (kite_reel + kite_bows), highflyer_meets: the bows go on the string, the string goes up the wind, the kite
// snatches it and hauls itself down to the lip, and the fight (enemy highflyer). Without them, the rim
// says what you'd need. No monsters: the save is in the bulb below.
// (draft, 23 November 2026)
// Tile key (the ember lands' letters, drawn as glass in these rooms: src/overworld/glassTiles.js):
//   .  glass ground   ,  glass with ash in its hollows   #  thick glass   W  a face of fused glass
//   b / B  glass shelves (the jump steps)   O  a lump of glass   *  a hot crack (solid until ash smothers it)
//   /  the tube's mouth, open to the fire far down (solid)

export const GH_SPIRE_LIP = {
  id: 'gh_spire_lip',
  name: "THE LIP",
  // Drawn and lit as the ember lands (so the heaps, the embers, the digging, the weather and the fights all work
  // here), as glass (glassTiles.js: every gh_ room), with its own title card (THE GLASS HOLLOW).
  area: 'ashroad',
  titleArea: 'glass',
  tileLook: 'ember',
  music: null,
  ambience: 'ash_waste',
  weather: { kind: 'ash_warm', flakes: 0.1, haze: 0.2, gusts: 0.6, embers: 2.6, warm: 1.4, fall: 0.3 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, the green of the glass (src/overworld/lamplight.js).
  lamplight: { tint: '26, 58, 50' },
  // The shard up in the sky calling to the Fallen Star (src/overworld/starPull.js).
  starPull: 1,

  tiles: [
    '##############################',
    '##############################',
    '#######WWWWWWWWWWWWWWWW#######',
    '#####WW................WW#####',
    '#####.....,..............#####',
    '####.......//////........#####',
    '###......//////////.......####',
    '###.....////////////.......###',
    '##.....//////////////......###',
    '##.....//////////////.......##',
    '###....//////////////......###',
    '###.....////////////.......###',
    '####.....//////////.......####',
    '####.......//////.........####',
    '#####.....................####',
    '#####.........,..........#####',
    '#######................#######',
    '##########..........##########',
    '#############....#############',
    '#############....#############',
    '#############....#############',
    '#############....#############',
  ],

  playerStart: { x: 14, y: 20 },

  doors: [
    { x: 13, y: 21, w: 4, h: 1, to: 'gh_quiet_bulb', spawn: { x: 20, y: 7 } },
  ],

  cutscenes: [
    { x: 6, y: 17, w: 18, h: 1, scene: 'the_lip' },
    // (27 Nov 2026) Widened to the whole of row 15 (x 5-24), so there's no way round it at the ends.
    { x: 5, y: 15, w: 20, h: 1, scene: 'highflyer_meets', gear: ['kite_reel', 'kite_bow_ribbon', 'kite_bow_sock', 'kite_bow_pinafore'] },
  ],

  textFile: 'interactions/glasshollow.txt',
  props: [
    // The kite, high on the hot wind over the hole, till it comes down.
    { sprite: 'gh_updraft', x: 14, y: 3, animation: 'gh_kite_fly', speed: 0.22, walkable: true, flat: true, decor: true, until: 'highflyer_meets', cast: 'kite_high' },
    // The glass lip round the hole.
    { sprite: 'gh_lip_rim', x: 8, y: 14, text: 'lip_rim' },
    { sprite: 'gh_lip_rim', x: 19, y: 14, text: 'lip_rim' },
    { sprite: 'gh_lip_rim', x: 4, y: 9, text: 'lip_rim' },
    { sprite: 'gh_lip_rim', x: 23, y: 8, text: 'lip_rim' },
    { sprite: 'gh_shard_c', x: 6, y: 4, text: 'glass_shards' },
    { sprite: 'gh_shards', x: 21, y: 4, text: 'glass_shards' },
    { sprite: 'gh_shard_b', x: 24, y: 15, text: 'glass_shards' },
    { sprite: 'gh_updraft', x: 11, y: 13, animation: 'gh_updraft', speed: 0.15, walkable: true, flat: true, decor: true },
    { sprite: 'gh_updraft', x: 17, y: 12, animation: 'gh_updraft', speed: 0.13, walkable: true, flat: true, decor: true },
    { sprite: 'gh_updraft', x: 14, y: 6, animation: 'gh_updraft', speed: 0.17, walkable: true, flat: true, decor: true },
    { sprite: 'lc_glow', x: 14, y: 10, walkable: true, flat: true, glow: [{ dy: -4, pool: 160, strength: 0.4, flicker: 0.14, color: '255, 120, 44' }] },
  ],

  // None: the save is in the bulb below.
  npcs: [],

  tileTexts: { '#': 'glass_wall', W: 'glass_wall', O: 'glass_lump', b: 'glass_shelf', B: 'glass_shelf', '/': 'tube_mouth', ',': 'glass_ash' },
};
