// THE CELLAR ROW: east of the swept street (Chapter 6, area 2), where the houses are buried so
// deep that only their cellars are dug out. Last night a slide came down off the bank and
// filled the far end of the row to the lintels. Thimble's house is the one on the row dug out
// whole, roof and all (28 Nov 2026: a real house, hd_thimble_house, with its kitchen inside,
// hearth_thimbles_kitchen): the way through to the old square is down the steps at the back of
// its kitchen, and its door is barred from inside: whoever went in last barred it and came out by
// the coal chute, and then the slide came down on the chute.
// DIGGING, TAUGHT HERE (src/overworld/digging.js). Coming in: dig_lesson. Dibble, a rabbit kid,
// comes up out of the ash in front of you and shows Bramble how Hearth's kids dig (Bramble's ASH
// branch opens, src/data/skills.js). Then: a practice mound by her (something in it), and the
// chute (soft ash, a burrow just his size: he digs it and squeezes in, and lets you in at the door:
// bramble_lets_us_in, 27 Nov 2026), and the door leads into Thimble's kitchen, whose cellar runs on
// under the slide to the square.
// No monsters (a town). (draft, 22 November 2026)
// Tile key (src/overworld/hearthTiles.js, hearth):
//   #  the drift   W  a dug face   e  eaves   a  a house front, the cellar wall   8  a shut cellar door
//   .  ash   :  the old road   X  the step down to Thimble's door
// Thimble's house stands on x 13-21, rows 1-6: its tiles are solid drift and wall (the picture is
// laid over them); only its doorway (18-19, 6) is floor, and the door stands in it.

export const HEARTH_CELLAR_ROW = {
  id: 'hearth_cellar_row',
  name: 'THE CELLAR ROW',
  area: 'hearth',
  music: 'hearth',
  ambience: 'ash_waste',
  weather: 'ash_light',
  vesWell: true,

  tiles: [
    '##############################',
    '##############################',
    '##############################',
    '##############################',
    '##############################',
    'WWeeeeWWeeeeWaaaaaaaaa########',
    'WWaaaaWWaaa8Waaaaa..aa########',
    '..................XX##########',
    '...................###########',
    '::::::::::::::::::W###########',
    ':::::::::::::::::::###########',
    '..................############',
    '##...............#############',
    '##############################',
    '##############################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 7, w: 1, h: 5, to: 'hearth_swept_street', spawn: { x: 44, y: 8 } },
    // (28 Nov 2026) In at Thimble's door, once it's open: the kitchen (its cellar goes on under the slide to the
    // old square). Shut, the door stands in the doorway and nobody gets onto these tiles.
    { x: 18, y: 6, w: 2, h: 1, to: 'hearth_thimbles_kitchen', spawn: { x: 6, y: 9 } },
  ],

  // Dibble comes up out of the ash (9,8): just in from the street, before anyone's anywhere near her.
  cutscenes: [
    // (27 Nov 2026) banter_dig_better is now an optional look: Z on the shovel (14,11), after the lesson.
    // (draft, 5 Dec 2026) Down to row 12 as well: the bottom row of the street went round it, and Dibble and the
    // digging are both needed later (she's in the dawn scene; the chute needs digging).
    { x: 3, y: 7, w: 1, h: 6, scene: 'dig_lesson' },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    // (draft, 28 Nov 2026) Thimble's house: the roof under its cap of ash, the chimney smoking, the dormer and
    // three windows lit, the timber front with its doorway and the chute's hatch. One picture over solid tiles
    // (walkable: the tiles do the blocking, and its doorway stays clear for the door). First in the list, so the
    // chute and the door, on the same row, draw over it.
    {
      sprite: 'hd_thimble_house', x: 13, y: 6, text: 'thimble_house', walkable: true, animation: 'hd_thimble_house', speed: 0.4,
      glow: [
        { dx: -51, dy: -22, bloom: 9, strength: 0.42, flicker: 0.15, color: '255, 176, 88' },
        { dx: -8, dy: -22, bloom: 10, strength: 0.42, flicker: 0.15, color: '255, 176, 88' },
        { dx: 52, dy: -22, bloom: 8, strength: 0.4, flicker: 0.15, color: '255, 176, 88' },
        { dx: 26, dy: -58, bloom: 8, strength: 0.38, flicker: 0.12, color: '255, 176, 88' },
        { dx: -8, dy: 8, pool: 30, strength: 0.22, flicker: 0.1, color: '255, 176, 88' },
      ],
    },
    // The practice mound by Dibble, with something in it.
    { sprite: 'hd_soft_mound', x: 11, y: 10, dig: 'mound', text: 'practice_mound', digText: 'practice_dig', dugText: 'practice_dug' },
    // Thimble's coal chute, its hatch low in the house wall: soft ash packed in to the top.
    // (27 Nov 2026) Dug, Bramble squeezes in through it and lets you in at the door (bramble_lets_us_in). Dug, it
    // stays a slumped heap (its half-dug look), not a little doorway.
    { sprite: 'hd_soft_drift', x: 15, y: 6, dig: 'burrow', text: 'chute_drift', digText: 'chute_dig', digScene: 'bramble_lets_us_in', dugLook: 'hd_soft_drift_dig' },
    // Thimble's door, barred from inside (the bar is in the kitchen, where only Bramble could get at it).
    // (27 Nov 2026) The scene's actor takes its place (cast), and after it the door stands open for good: the way
    // in to the kitchen (the door above). (28 Nov 2026) An older save whose bar was lifted by hand (the switch
    // `thimble_bar`, from before the scene) still finds it open.
    { sprite: 'hd_cellar_door', x: 18, y: 6, text: 'cellar_door', cast: 'cellar_door', until: 'bramble_lets_us_in' },
    { sprite: 'hd_cellar_door_open', x: 18, y: 6, text: 'cellar_door_open', walkable: true, after: 'bramble_lets_us_in', glow: [{ dy: -12, bloom: 10, strength: 0.4, flicker: 0.25, color: '255, 176, 88' }, { dy: 6, pool: 40, strength: 0.42, flicker: 0.2, color: '255, 176, 88' }] },
    // Last night's slide, filling the end of the row.
    { sprite: 'hd_slide', x: 17, y: 10, text: 'cellar_slide' },
    // Dibble, after the lesson, digging about by the slide.
    { sprite: 'hd_dibble_shovel', x: 9, y: 8, npc: 'hearth_dibble', animation: 'hd_dibble', speed: 0.4, after: 'dig_lesson' },
    // The row's other cellars, and what's above them.
    { sprite: 'hd_chimney', x: 4, y: 3, text: 'hearth_chimney', animation: 'hd_chimney', speed: 0.4 },
    { sprite: 'ar_buried_roof', x: 9, y: 3, text: 'hearth_roof' },
    { sprite: 'hd_broom_lean', x: 12, y: 7, text: 'cellar_broom' },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_washing', x: 7, y: 12, decor: true },
    { sprite: 'cl6_chalk', x: 5, y: 11, walkable: true, flat: true, decor: true },
    // (draft, 27 Nov 2026) Optional, after Dibble's lesson: Z on the shovel plays banter_dig_better (Ves tries
    // the shovel; Bramble digs like a dog, all over her). It comes first, so it takes the press while it's there.
    { sprite: 'cl6_shovel', x: 14, y: 11, text: 'cellar_floor', notice: true, playScene: 'banter_dig_better', after: 'dig_lesson', until: 'banter_dig_better' },
    { sprite: 'cl6_shovel', x: 14, y: 11, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a lantern on its post, a bench of pots by the first door, the row's woodpile on the south side, a bird
    // table up on the drift.
    { sprite: 'cl6_lantern_post', x: 13, y: 7, animation: 'cl6_lantern_post', speed: 0.22, glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }], decor: true },
    { sprite: 'cl6_bench_pots', x: 5, y: 7, decor: true },
    { sprite: 'cl6_woodpile', x: 12, y: 12, decor: true },
    { sprite: 'cl6_bird_table', x: 24, y: 10, animation: 'cl6_bird_table', speed: 0.35, decor: true },
    { sprite: 'hd_pots_c', x: 8, y: 7, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'hearth_drift', W: 'hearth_face', e: 'hearth_eaves', a: 'cellar_wall', 8: 'cellar_other_door' },

  // None: a town.
  npcs: [],
};
