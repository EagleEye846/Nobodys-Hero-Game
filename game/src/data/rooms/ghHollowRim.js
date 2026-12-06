// THE GLASS HOLLOW (chapter 6's star detour, room 1 of 5): through the cleft at the back of Pim's hollow,
// down into a bowl of warm green-black glass where the star came down a hundred years ago and the sand ran.
// In the middle of the back wall, the SPIRE the star threw up as it landed (gh_spire_foot): a great tube of
// fused glass going up into the smoke, a hot wind roaring up it. The Fallen Star hums here, and only when
// you look straight up. High in the smoke over the spire, now and then, something glints.
// PUZZLE (the gust, the chapter's own): two hot cracks run right across the bowl, wall to wall (round rows 8 and 10;
// 29 Nov 2026 they wander and widen like real cracks instead of ruler lines, but are still rows 8 and 10 at
// x 8-10, 16-18 and 24-26, where the heaps land),
// and the spire's arch is drifted over with ash (17,5), so from the way in it looks like it has no door. The
// big heap (17,13), blown north from below it, fills both cracks in one go (or the two small ones, at
// (9,15) and (25,15), one crack each, and a walk along the strip between). Then blow the arch's heap aside
// (stand west of it and face east). The wind post (5,12) lays every heap back.
// Arrival: into_the_glass (Ves says it plainly: do this before the cave). A tektite and a glasswing, south.
// (draft, 23 November 2026)
// Tile key (the ember lands' letters, drawn as glass in these rooms: src/overworld/glassTiles.js):
//   .  glass ground   ,  glass with ash in its hollows   #  thick glass   W  a face of fused glass
//   b / B  glass shelves (the jump steps)   O  a lump of glass   *  a hot crack (solid until ash smothers it)
//   /  the tube's mouth, open to the fire far down (solid)

export const GH_HOLLOW_RIM = {
  id: 'gh_hollow_rim',
  name: "THE GLASS HOLLOW",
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
  starPull: 0.6,

  tiles: [
    '##################################',
    '###############WWWWW##############',
    '###########WWWW.....WWWW##########',
    '########WWW.....,........WWW######',
    '######WW....................WW####',
    '######........................####',
    '#####..,.......................###',
    '####.......****....****....,***.##',
    '###*********..******..*******.**##',
    '##.......,...........,..........##',
    '##***..******.*******.*******.**##',
    '##..****....***.....***.....***,##',
    '###.............................##',
    '###.....,...........O...........##',
    '####.............................#',
    '####....................,.......##',
    '#####..........................###',
    '######.....,..................####',
    '########..................,..#####',
    '###########..........#############',
    '##############....################',
    '##############....################',
    '##############....################',
    '##############....################',
  ],

  playerStart: { x: 15, y: 22 },

  doors: [
    { x: 14, y: 23, w: 4, h: 1, to: 'el_pims_hollow', spawn: { x: 11, y: 3 } },
    // Into the spire, under the arch (drifted over with ash till it's blown).
    { x: 17, y: 5, w: 1, h: 1, to: 'gh_spire_tube', spawn: { x: 12, y: 91 } },
  ],

  cutscenes: [
    { x: 14, y: 20, w: 4, h: 1, scene: 'into_the_glass' },
  ],

  textFile: 'interactions/glasshollow.txt',
  props: [
    // The spire's foot, rising out of the back of the bowl, and the heap over its arch.
    { sprite: 'gh_spire_foot', x: 16, y: 4, text: 'spire_foot' },
    { sprite: 'ar_drift', x: 17, y: 5, heap: 1, text: 'arch_heap' },
    // The heaps: one big one in the middle, two small ones out to the sides.
    { sprite: 'ar_drift_mid', x: 17, y: 13, heap: 2, text: 'heap' },
    { sprite: 'ar_drift', x: 9, y: 15, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 25, y: 15, heap: 1, text: 'heap' },
    { sprite: 'ar_windpost', x: 5, y: 12, text: 'glass_windpost', ashReset: true, animation: 'ar_windpost', speed: 0.35 },
    // High in the smoke over the spire, a glint (the kite), and the heat going up the spire.
    { sprite: 'gh_updraft', x: 22, y: 1, animation: 'gh_kite_glint', speed: 0.5, walkable: true, flat: true, decor: true },
    { sprite: 'gh_updraft', x: 19, y: 3, animation: 'gh_updraft', speed: 0.18, walkable: true, flat: true, decor: true },
    { sprite: 'gh_updraft', x: 15, y: 3, animation: 'gh_updraft', speed: 0.22, walkable: true, flat: true, decor: true },
    // Glass standing out of the ground where it ran, in clumps against the walls, and cracks like ice.
    { sprite: 'gh_shards', x: 5, y: 6, text: 'glass_shards' },
    { sprite: 'gh_shard_c', x: 28, y: 5, text: 'glass_shards' },
    { sprite: 'gh_shard_a', x: 3, y: 9, text: 'glass_shards' },
    { sprite: 'gh_shards', x: 27, y: 12, text: 'glass_shards' },
    { sprite: 'gh_shard_b', x: 8, y: 17, text: 'glass_shards' },
    { sprite: 'gh_shard_a', x: 24, y: 18, text: 'glass_shards' },
    { sprite: 'gh_shard_b', x: 11, y: 5, text: 'glass_shards' },
    { sprite: 'cl6_obsidian', x: 22, y: 6, decor: true },
    { sprite: 'gh_glass_crack', x: 10, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'gh_glass_crack_b', x: 20, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'gh_glass_crack', x: 5, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'gh_glass_crack_b', x: 26, y: 9, walkable: true, flat: true, decor: true },
    // The cracks glowing, and the star-light on the spire.
    { sprite: 'lc_glow', x: 8, y: 8, walkable: true, flat: true, glow: [{ dy: -4, pool: 100, strength: 0.32, flicker: 0.14, color: '255, 120, 44' }] },
    { sprite: 'lc_glow', x: 24, y: 10, walkable: true, flat: true, glow: [{ dy: -4, pool: 100, strength: 0.32, flicker: 0.14, color: '255, 120, 44' }] },
    { sprite: 'lc_glow', x: 14, y: 10, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.32, flicker: 0.14, color: '255, 120, 44' }] },
    { sprite: 'lc_glow', x: 17, y: 3, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.3, flicker: 0.14, color: '191, 244, 255' }] },
    // Blown into the corner past the cracks long ago.
    { sprite: 'gold_pouch', x: 31, y: 7, text: 'glass_pouch', gold: 40, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
  ],

  // A tektite south-west (the hollow's own, 29 Nov 2026, was an ashling) and a glasswing south-east, clear of the way in and of the heaps.
  npcs: [
    { enemy: 'tektite', x: 10, y: 18, patrol: [8, 12], behaviour: 'patrol' },
    // (draft, 29 Nov 2026) A glasswing, the hollow's own, where the soot gull was.
    { enemy: 'glasswing', x: 25, y: 17, patrol: [22, 28], behaviour: 'wander' },
  ],

  tileTexts: { '#': 'glass_wall', W: 'glass_wall', O: 'glass_lump', b: 'glass_shelf', B: 'glass_shelf', '/': 'tube_mouth', ',': 'glass_ash' },
};
