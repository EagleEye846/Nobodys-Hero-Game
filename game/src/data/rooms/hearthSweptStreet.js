// THE SWEPT STREET: Hearth's high street (Chapter 6, area 2), dug out like a trench to the
// height of the eaves: the house fronts down one side, the drift up level with the roofs on the
// other, and the chimneys of the houses under it smoking out of the ash. Every doorstep swept
// every morning, a half ring of ash pushed back from each; a pot of green on every sill. Three
// sweepers at it. The inn (the Banked Fire) and Hettie Flint's smithy have doors on the street;
// a cut goes up between the houses to the pot garden; east is the cellar row. The peddler's
// wagon stands in a bay dug out of the drift: the Ash Road Stall (shop `ash_road_stall`).
// Coming up the street the first time after the welcome: tatter_on_the_barrel (Ferris, the
// Seventh Hero, announcing himself to people who are sweeping). PUZZLE-FREE, no monsters. (draft)
// Tile key (src/overworld/hearthTiles.js, hearth):
//   #  the drift   W  a dug face   e  eaves   a / w  a house front, and with a window
//   D  a house door (the inn, the smithy)   8  a shut door   X  a swept doorstep   :  the old road

export const HEARTH_SWEPT_STREET = {
  id: 'hearth_swept_street',
  name: 'THE SWEPT STREET',
  area: 'hearth',
  music: 'hearth',
  ambience: 'ash_waste',
  weather: 'ash_light',
  vesWell: true,

  tiles: [
    '######################..######################',
    '######################..######################',
    '######################..######################',
    '##eeeeeeeeeeeeeeeee###..###eeeeeeeeeeeeeeeee##',
    'WWawawwawwwwaawawwaWWW..WWWawwaawwawawwwaawaWW',
    'WWaa8aaaaDaaaaa8aaaWWW..WWWaaaDaaDaa8aaaa8aWWW',
    '....XXX..XXX...XXX.....,::..XXX.....XXX..XXX..',
    '........................::....................',
    '::::::::::::::::::::::::::::::::::::::::::::::',
    '::::::::::::::::::::::::::::::::::::::::::::::',
    '..............................,...............',
    '...,.........................................#',
    '#########............##########...############',
    '#########.....:......##########...############',
    '##############################################',
    '##############################################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'hearth_gate_trench', spawn: { x: 30, y: 8 } },
    { x: 45, y: 8, w: 1, h: 2, to: 'hearth_cellar_row', spawn: { x: 1, y: 9 } },
    // The Banked Fire (the inn) and the smithy.
    { x: 9, y: 5, w: 1, h: 1, to: 'hearth_inn', spawn: { x: 9, y: 12 } },
    { x: 30, y: 5, w: 1, h: 1, to: 'hearth_smithy', spawn: { x: 9, y: 11 } },
    // Up the cut between the houses to the pot garden.
    { x: 22, y: 0, w: 2, h: 1, to: 'hearth_pot_garden', spawn: { x: 13, y: 16 } },
    // (draft, 23 Nov 2026) Old Brush's door (33,5), once the ash heaped against it has been blown off its
    // step: the Sweep's House (secret_sweeps_house). Nobody in the party mentions it.
    { x: 33, y: 5, w: 1, h: 1, to: 'secret_sweeps_house', spawn: { x: 6, y: 11 } },
  ],

  // Ferris on his barrel, the first time you come up the street after the welcome. The trigger is
  // the width of the street just in from the gate trench; his barrel (25,7) and the sweepers
  // (6,7), (16,7) and (37,7) stand clear of every walk in it.
  cutscenes: [
    // (27 Nov 2026) The two street talks are optional looks now: banter_why_sweep at the broom (43,6) and
    // banter_tea_after at the stoat (6,7), after Ferris on the barrel and before the dragon.
    // (draft, 26 Nov 2026) Bramble and Ferris's hat, at the barrel, after the Cinderwyrm (src/data/scenes/hearthLater.js).
    // (27 Nov 2026) A band right across the street at the barrel (x 25, rows 6-11), not a patch on the road.
    { x: 25, y: 6, w: 1, h: 6, scene: 'not_a_tuesday', after: 'dragon_beaten' },
    { x: 3, y: 6, w: 1, h: 6, scene: 'tatter_on_the_barrel', after: 'hearth_welcome' },
    // (draft, 5 Dec 2026) Two more you can't miss on the first way through, after the barrel (Patrick: meeting Sallow
    // and Hettie's lesson play for sure). Bramble spots a leaf up the cut and runs for it (green_up_the_cut: the band
    // at x 20, rows 6-13, wall to wall, just short of the cut), which takes you up into the pot garden onto Sallow's
    // band. Then, past the cut, Hettie shouts you in off the road (hettie_calls_you_in: x 27, rows 6-11, wall to
    // wall, short of her door), which takes you down onto the lesson's band in the forge. Neither once you've already
    // had what it leads to, nor once you're out of Hearth (the woods on, or the dragon beaten).
    { x: 20, y: 6, w: 1, h: 8, scene: 'green_up_the_cut', after: 'tatter_on_the_barrel', until: ['bramble_and_sallow', 'woods_under_ash', 'dragon_beaten'] },
    { x: 27, y: 6, w: 1, h: 6, scene: 'hettie_calls_you_in', after: 'tatter_on_the_barrel', until: ['smiths_lesson', 'woods_under_ash', 'dragon_beaten'] },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    // The inn's and the smithy's signs, out on iron brackets fixed to the walls.
    { sprite: 'hd_sign_inn', x: 10, y: 4, text: 'street_inn_sign' },
    { sprite: 'hd_sign_smith', x: 31, y: 4, text: 'street_smith_sign' },
    // The sweepers, each at their own step.
    // (draft, 27 Nov 2026) Optional, after Ferris on the barrel and till the dragon: Z on the stoat plays banter_tea_after
    // (her broom keeps getting Bramble's boots) instead of her usual words. It comes first, so it takes the press.
    { sprite: 'hd_sweeper_stoat', x: 6, y: 7, text: 'street_rota', animation: 'hd_sweeper_stoat', speed: 0.3, notice: true, playScene: 'banter_tea_after', after: 'tatter_on_the_barrel', until: ['banter_tea_after', 'dragon_beaten'] },
    { sprite: 'hd_sweeper_stoat', x: 6, y: 7, npc: 'hearth_sweeper_stoat', animation: 'hd_sweeper_stoat', speed: 0.3 },
    { sprite: 'hd_sweeper_vole', x: 16, y: 7, npc: 'hearth_sweeper_vole', animation: 'hd_sweeper_vole', speed: 0.34 },
    { sprite: 'hd_sweeper_hare', x: 37, y: 7, npc: 'hearth_sweeper_hare', animation: 'hd_sweeper_hare', speed: 0.28 },
    // Swept steps: a half ring of ash pushed back from each doorstep (flat).
    { sprite: 'hd_swept_step', x: 3, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'hd_swept_step', x: 14, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'hd_swept_step', x: 35, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'hd_swept_step', x: 40, y: 6, walkable: true, flat: true, decor: true },
    // (draft, 27 Nov 2026) Optional: Z on the broom plays banter_why_sweep (Bramble has a go; the ash comes straight
    // back). It comes first, so it takes the press while it's there; then the plain broom below.
    { sprite: 'hd_broom_lean', x: 43, y: 6, text: 'street_broom', notice: true, playScene: 'banter_why_sweep', until: 'banter_why_sweep' },
    { sprite: 'hd_broom_lean', x: 43, y: 6, text: 'street_broom' },
    // The peddler's wagon in its bay, and the peddler: the Ash Road Stall.
    { sprite: 'hd_wagon', x: 12, y: 13, shop: 'ash_road_stall' },
    { sprite: 'hd_peddler', x: 17, y: 12, shop: 'ash_road_stall', animation: 'hd_peddler', speed: 0.5 },
    // Ferris's barrel (he stands on it in his scene; after, it's just a barrel).
    { sprite: 'al_barrel', x: 25, y: 7, text: 'street_barrel' },
    { sprite: 'al_signboard', x: 20, y: 6, text: 'street_rota' },
    { sprite: 'al_pump', x: 33, y: 10, text: 'street_pump' },
    // The drift on the far side: the chimneys of the houses under it, smoking; a roof's ridge.
    { sprite: 'hd_chimney', x: 5, y: 13, text: 'hearth_chimney', animation: 'hd_chimney', speed: 0.42 },
    { sprite: 'hd_chimney', x: 26, y: 13, text: 'hearth_chimney', animation: 'hd_chimney', speed: 0.37 },
    { sprite: 'hd_chimney', x: 40, y: 13, text: 'hearth_chimney', animation: 'hd_chimney', speed: 0.45 },
    { sprite: 'ar_buried_roof', x: 35, y: 14, text: 'hearth_roof' },
    { sprite: 'ar_buried_roof', x: 1, y: 14, text: 'hearth_roof' },
    { sprite: 'al_barrel', x: 32, y: 12, text: 'street_bay_barrel' },
    // (draft, 23 Nov 2026) A SECRET (notes/docs/secrets-ch6-2026-11-23.md): the one step on the street nobody
    // sweeps. Old Brush's, the town's sweep, gone since last winter. The ash has heaped against his door (33,6)
    // the way it does anywhere nobody pushes it back. Ves's gust sweeps it (along the street, either way; from
    // in front it only packs tighter against the door), and the door opens on his house. The hints: the heap
    // itself, the only one in Hearth, and the hare sweeper's third talk.
    // (The life pass's pot stand was at 33,6, on this step; moved to 39,6 so the heap and the door stay clear.)
    { sprite: 'ar_drift_mid', x: 33, y: 6, heap: 2, text: 'unswept_heap' },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_washing', x: 36, y: 11, decor: true },
    { sprite: 'cl6_cat', x: 21, y: 6, decor: true },
    { sprite: 'hd_pots_a', x: 12, y: 6, decor: true },
    { sprite: 'hd_pots_c', x: 39, y: 6, decor: true },
    { sprite: 'cl6_shovel', x: 24, y: 11, decor: true },
    { sprite: 'cl6_chalk', x: 27, y: 10, walkable: true, flat: true, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // lanterns on posts at either end of the house fronts, a bench of pots by the rota board, the street's
    // woodpile and a tin bath of greens against the south face, and up on the drift a bird table with sparrows
    // at it.
    { sprite: 'cl6_lantern_post', x: 11, y: 6, animation: 'cl6_lantern_post', speed: 0.22, glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }], decor: true },
    { sprite: 'cl6_lantern_post', x: 44, y: 6, animation: 'cl6_lantern_post', speed: 0.22, glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }], decor: true },
    { sprite: 'cl6_bench_pots', x: 18, y: 6, decor: true },
    { sprite: 'cl6_woodpile', x: 27, y: 11, decor: true },
    { sprite: 'cl6_tin_bath', x: 41, y: 11, text: 'cl6_tin_bath' },
    { sprite: 'cl6_bird_table', x: 44, y: 13, animation: 'cl6_bird_table', speed: 0.35, decor: true },
    { sprite: 'cl6_crow', x: 30, y: 13, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'hd_pot_seedling', x: 2, y: 6, decor: true },
    { sprite: 'hd_pot_seedling', x: 7, y: 6, decor: true },
    { sprite: 'hd_pot_seedling', x: 42, y: 6, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'hearth_drift', W: 'hearth_face', e: 'hearth_eaves', a: 'hearth_wall', w: 'hearth_window', 8: 'hearth_door_shut' },

  // None: a town.
  npcs: [],
};
