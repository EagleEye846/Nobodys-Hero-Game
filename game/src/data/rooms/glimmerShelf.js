// THE SHELF: a ledge path along the wall of the great cavern, a long way up,
// with the whole buried kingdom hanging in the haze below the open edge. Half
// way along, the ledge has simply fallen away: five tiles of air.
//
// (draft, 23 Nov puzzle pass) No puzzle here any more: it's a view, and the
// first look at how the Glimmering works. The light is already on when you
// arrive. A sun-crystal throws its beam along the ledge, two fixed prisms turn
// it down and across the gap, and a crystal eye on the far ledge holds a bridge
// of light over the air. You walk across it with the whole kingdom under your
// boots. Somebody small set it up long ago and left it burning "in case" (the
// new sign). The Prism Hall next door is where you first work the light
// yourself; here you only watch it work. Turning a prism (Z) breaks the beam,
// harmlessly: the eye is latched, so the bridge stays.
//
// beam: the sun-crystal at 3,6 throws right along row 6 to the prism at 10,6,
//   set '\\', which turns it down column 10 to the prism at 10,8, set '\\',
//   which sends it right along row 8: over the gap (12-16) to the eye at 24,8.
//   (The old version, with a loose prism to slide into place, is backed up in
//   notes/overnight-backup-2026-11-22/ch4-puzzle-pass/.)
// Tile key (see src/overworld/brightTiles.js for how the Glimmering draws them):
//   #  dark rock overhead (solid)   W  rock face with veins of crystal (solid)
//   V  wall with a fat glowing vein (solid)   H  wall hung with glowing moss
//   .  lilac cave floor   ,  glowing moss   ~  glowing pool (solid)
//   b  amethyst block, 12 high   B  amethyst block, 24 high
//   O  crystal cluster (solid)   J  crystal spires (solid)   ^  crystal spike
//   p  small glowing mushrooms (solid)   N  glowing ferns (walkable)
//   _  open air: the view over the edge shows through
export const GLIMMER_SHELF = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'glimmer_shelf',
  // The room's name, for the Room Editor.
  name: 'THE SHELF',
  // The region it's in (see src/data/areas.js): names the title card you see
  // on arriving from another region, and picks the battle background.
  area: 'glimmer',
  // "The Glimmering" (src/data/music/glimmerTheme.js).
  music: 'glimmer',
  // The sounds of the place, under the song (see AMBIENCES in src/audio/music.js).
  ambience: 'crystal',
  // How it rings (a huge space: ECHOES in src/audio/music.js).
  echo: 'cavern',
  // The view down over the buried kingdom, behind the open air.
  vista: { kind: 'kingdom' },

  tiles: [
    '################################',
    '################################',
    '#WWVWWWWWWWHWWWWWWWWVWWWWWWWHWW#',
    '#WWWWKWWWWWWWWWWWKWWWWWWWWWWWWW#',
    '#..,,..N..O._____..........B,,N#',
    '#.,,........_____..........B..N#',
    '#...,,......_____..........b,,.#',
    '............_____.....p.........',
    '............_____...............',
    '#....~~....._____..........N...#',
    '#...~~~,...._____...,,....p....#',
    '#______________________________#',
    '#______________________________#',
    '#______________________________#',
    '#______________________________#',
    '#______________________________#',
  ],


  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 7 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 7, w: 1, h: 2, to: 'glimmer_landing', spawn: { x: 28, y: 8 } },
    { x: 31, y: 7, w: 1, h: 2, to: 'glimmer_prism_hall', spawn: { x: 1, y: 7 } },
  ],

  // A span of light over the gap, once the eye across it has been lit.
  lightBridges: [
    { x: 12, y: 8, w: 5, h: 1, when: 'shelf_eye' },
  ],

  // Things you can press Z on. `text` names a section of this room's text file.
  textFile: 'interactions/glimmer_caves.txt',
  props: [
    // beam: row 6, then down column 10, then row 8 across the gap.
    { sprite: 'sun_crystal', x: 3, y: 6, beam: 'right', text: 'sun_crystal' },
    // (draft) Both prisms fixed and already set: the light is on when you arrive.
    { sprite: 'prism', x: 10, y: 6, mirror: '\\', text: 'prism_first' },
    { sprite: 'prism', x: 10, y: 8, mirror: '\\', text: 'prism_first' },
    { sprite: 'sign', x: 11, y: 9, text: 'shelf_sign_lit' },
    { sprite: 'crystal_eye', x: 24, y: 8, eye: 'shelf_eye', text: 'crystal_eye' },
    // The ledge, the edge and the things on it.
    { sprite: 'crystal_bloom', x: 6, y: 5, text: 'shelf_bloom', animation: 'crystal_bloom', speed: 0.6 },
    { sprite: 'crystal_teal_l', x: 20, y: 5, text: 'shelf_crystal' },
    { sprite: 'crystal_pink_s', x: 22, y: 4, text: 'shelf_crystal' },
    { sprite: 'crystal_gold_s', x: 8, y: 10, text: 'shelf_crystal' },
    { sprite: 'crystal_violet_s', x: 18, y: 10, text: 'shelf_crystal' },
    { sprite: 'glowcap_big', x: 2, y: 5, text: 'shelf_glowcap' },
    { sprite: 'glowcap_trio', x: 25, y: 10, text: 'shelf_trio' },
    { sprite: 'glowcap_tall', x: 27, y: 7, text: 'shelf_glowcap' },
    { sprite: 'glow_moss', x: 7, y: 9, walkable: true, animation: 'glow_moss', speed: 0.7, decor: true },
    { sprite: 'glow_moss', x: 3, y: 8, walkable: true, animation: 'glow_moss', speed: 0.7, decor: true },
    { sprite: 'glow_moss', x: 19, y: 8, walkable: true, animation: 'glow_moss', speed: 0.7, decor: true },
    { sprite: 'sign', x: 11, y: 6, text: 'shelf_sign' },
    // A purse up on the high block (b, then B), on the far ledge.
    { sprite: 'gold_pouch', x: 27, y: 4, text: 'shelf_purse', gold: 65, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // --- life pass: things to see and poke (all bodiless) ---
    // --- end life pass ---
  ],
  tileTexts: {
    '#': 'cave_rock', W: 'cave_wall', V: 'cave_vein', H: 'cave_moss_wall', K: 'cave_wall',
    '~': 'cave_pool', O: 'cave_cluster', J: 'cave_spires', '^': 'cave_spike', p: 'cave_mushrooms',
    _: 'shelf_edge',
  },

  // A gleamsnail on the near ledge's top edge (clear of the beams, rows 6 and
  // 8, and of column 10), and a quartzling pretending to be one of the crystals
  // on the far one. No scenes here, so nothing to keep clear of.
  npcs: [
    { enemy: 'gleamsnail', x: 4, y: 4, patrol: [2, 6], behaviour: 'patrol' },
    { enemy: 'quartzling', x: 21, y: 6, patrol: [21, 21], behaviour: 'disguise', reach: 3 },
    // A prismoth flutters about the east ledge beyond the gap (x 18 to 23, row
    // 9), south of the crystal eye (24,8) and well off the beams and the loose
    // prism (all on the west side, x 3 to 11).
    { enemy: 'prismoth', x: 20, y: 9, patrol: [18, 23], behaviour: 'wander' },
  ],
};
