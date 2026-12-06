// THE CHOKED TUBE (the star detour, room 3 of 5): higher up the spire, where it narrows and the ash blown up it
// for a hundred years has packed in. The way on (the neck, x 13-14, rows 7-10) is shut by a disc of glass the size
// of a door that fell across the tube and jammed: the HATCH. The old fire-watchers' brazier stands right under
// it (13,12), buried in ash. (draft, 23 November 2026; made a harder, linked puzzle 29 November 2026)
// THE PUZZLE, five linked steps, every mechanic of the ember lands at once:
//   1. Blow the heap (2) off the brazier. Only WEST does any good: the gust runs along row 12 and drops one
//      heap's worth into the line of hot cracks (x 8, rows 12-19) that cuts off the west strip, so there's a
//      way over at (8,12); the rest lands just past it, at (7,12), right in the way. (East it's wasted, north
//      it jams the neck: the wind post by the way in lays it back.)
//   2. Blow that leftover on (from 8,12, west): it fetches up in the corner (6,12).
//   3. The pocket of hot floor in the west wall (2,16) is behind soft ash (5,16), at the end of a little nook
//      (6,16) whose only way in is over a vent (7,16; up 2.4 s, down 1.6 s). Ves holds it down (3.5 s): in,
//      Bramble digs, out again before it breathes.
//   4. Bramble crawls in (steered, E), takes a coal, and comes back out past the vent between breaths.
//   5. A split in the east wall lets the hot wind in, in gusts, across the floor between the cracks and the
//      brazier (box x 10-12): a hard gust snuffs the coal unless Ves shields it (stand still, her beside
//      him) or he dashes the three cold tiles between gusts. Lit, the draught lifts the hatch.
// Failing is safe: a burn puts you back on the last cool ground; a dead coal means another trip to the pocket.
// A soft mound in the east (22,15) has a purse under it. A cullet, east.
// Tile key (the ember lands' letters, drawn as glass in these rooms: src/overworld/glassTiles.js):
//   .  glass ground   ,  glass with ash in its hollows   #  thick glass   W  a face of fused glass
//   b / B  glass shelves (the jump steps)   O  a lump of glass   *  a hot crack (solid until ash smothers it)
//   /  the tube's mouth, open to the fire far down (solid)

export const GH_CHOKED_TUBE = {
  id: 'gh_choked_tube',
  name: "THE CHOKED TUBE",
  // Drawn and lit as the ember lands (so the heaps, the embers, the digging, the weather and the fights all work
  // here), as glass (glassTiles.js: every gh_ room), with its own title card (THE GLASS HOLLOW).
  area: 'ashroad',
  titleArea: 'glass',
  tileLook: 'ember',
  music: 'ashEerie',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.18, haze: 0.3, gusts: 0.3, embers: 1.6, warm: 1.1, fall: 0.5 },
  battleArea: 'glass_hollow',
  // (draft, 29 Nov 2026) The crater's fights have their own song (glassBattleTheme.js).
  battleSongs: { ashBattle: 'glassBattle' },
  vesWell: true,
  // Lit from below, the green of the glass (src/overworld/lamplight.js).
  lamplight: { tint: '26, 58, 50' },
  // The shard up in the sky calling to the Fallen Star (src/overworld/starPull.js).
  starPull: 0.8,

  tiles: [
    '#############..#############',
    '###########WW..WW###########',
    '#########WW......WW#########',
    '#########..........#########',
    '########...,........########',
    '#######..............#######',
    '#########..........#########',
    '#############..#############',
    '#############..#############',
    '#############..#############',
    '###########WW..WWW##########',
    '######WWWWW.......WWWWW#####',
    '####WW..*...............####',
    '####....*................###',
    '##WW##..*........,........##',
    '#....##.*..................#',
    '#..,....*.................##',
    '#....##.*...***...........##',
    '######..*...,.............##',
    '######..*......,.........###',
    '###########........#########',
    '#############....###########',
    '#############..#############',
  ],

  playerStart: { x: 13, y: 21 },
  indoors: true,
  embers: { reach: 8 },
  // (29 Nov 2026) The hot wind through the split in the east wall, in gusts, across the floor before the brazier
  // (emberLands.js: a hard gust snuffs a coal carried through the box unless Ves is shielding it).
  windBridge: { box: [10, 12, 12, 19], every: 3.8, warn: 1.2, lasts: 1.0, blow: 1 },

  doors: [
    { x: 13, y: 22, w: 2, h: 1, to: 'gh_spire_tube', spawn: { x: 12, y: 1 } },
    { x: 13, y: 0, w: 2, h: 1, to: 'gh_quiet_bulb', spawn: { x: 10, y: 14 } },
  ],

  cutscenes: [],

  textFile: 'interactions/glasshollow.txt',
  props: [
    // The hatch, jammed across the neck; the brazier right under it that lifts it, buried in a heap of ash.
    { sprite: 'gh_hatch', x: 13, y: 9, opensWith: ['spire_draft'], openLook: 'gh_hatch_open', text: 'hatch', openText: 'hatch_open' },
    { sprite: 'aw_brazier', x: 13, y: 12, brazier: 'spire_draft', text: 'spire_brazier' },
    { sprite: 'ar_drift', x: 13, y: 12, heap: 2, text: 'brazier_heap' },
    // The wind post by the way in: everything blown laid back.
    { sprite: 'ar_windpost', x: 17, y: 18, ashReset: true, text: 'glass_windpost', animation: 'ar_windpost', speed: 0.35 },
    // The pocket: a vent breathing in front of it, soft ash in its mouth, the hot floor inside.
    { sprite: 'el_vent', x: 7, y: 16, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pocket', hold: 3.5, cycle: [2.4, 1.6] }, text: 'pocket_vent' },
    { sprite: 'hd_soft_drift', x: 5, y: 16, dig: 'burrow', text: 'pocket_drift', digText: 'pocket_dig' },
    { sprite: 'el_smoulder', x: 2, y: 16, text: 'pocket_smoulder', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    { sprite: 'lc_glow', x: 2, y: 16, walkable: true, flat: true, glow: [{ dy: -4, pool: 70, strength: 0.4, flicker: 0.14, color: '255, 120, 44' }] },
    // The split the hot wind gets in by, low in the east wall.
    { sprite: 'gh_glass_crack', x: 25, y: 14, walkable: true, flat: true, text: 'glass_split' },
    { sprite: 'gh_updraft', x: 11, y: 14, animation: 'gh_updraft', speed: 0.12, walkable: true, flat: true, decor: true },
    // A soft mound, and what's under it.
    { sprite: 'hd_soft_mound', x: 22, y: 15, dig: 'mound', text: 'soft_mound', digSets: 'gh_choked_mound' },
    { sprite: 'gold_pouch', x: 22, y: 15, after: 'gh_choked_mound', text: 'choked_pouch', gold: 60, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The glass, the heat. (The two loose drifts that stood about as decor are gone: they looked just like the
    // heaps you blow.)
    { sprite: 'gh_bulge', x: 16, y: 12, text: 'glass_bulge' },
    { sprite: 'gh_shard_a', x: 24, y: 13, text: 'glass_shards' },
    { sprite: 'gh_shard_b', x: 18, y: 19, text: 'glass_shards' },
    { sprite: 'gh_shards', x: 9, y: 3, text: 'glass_shards' },
    { sprite: 'gh_updraft', x: 14, y: 4, animation: 'gh_updraft', speed: 0.2, walkable: true, flat: true, decor: true },
    { sprite: 'lc_glow', x: 8, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.3, flicker: 0.14, color: '255, 120, 44' }] },
    { sprite: 'lc_glow', x: 13, y: 17, walkable: true, flat: true, glow: [{ dy: -4, pool: 100, strength: 0.32, flicker: 0.14, color: '255, 120, 44' }] },
  ],

  // A cullet (the hollow's own, 29 Nov 2026, was a cinder adder), east, away from the pocket and the brazier.
  npcs: [
    { enemy: 'cullet', x: 20, y: 17, patrol: [18, 24], behaviour: 'wander' },
  ],

  tileTexts: { '#': 'glass_wall', W: 'glass_wall', O: 'glass_lump', b: 'glass_shelf', B: 'glass_shelf', '/': 'tube_mouth', ',': 'glass_ash' },
};
