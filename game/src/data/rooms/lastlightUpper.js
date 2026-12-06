// THE UPPER HALL: the last room before the lamp. A signal lamp stands on an iron pillar in the middle
// of the north wall (15,3) and turns all the way round, throwing its beam across the floor.
// (draft, 30 Nov 2026, A8: made hard) The lamp has TWO LENSES back to back, so two beams go round, a turn
// every 5.1 seconds: a beam crosses any spot every 2.6 seconds. The pillars stand alone and far from the
// lamp, so each throws only a thin wedge of shadow, and the floor between is open. THREE RUNS, all against
// the beam (it sweeps east to west along the floor), all at a run (walking never makes it, and the friends
// trail behind you, so the shadow you stop in has to hold all three):
//   1. the arrival's shadow (behind the crate and the broken pillars, x 1-6, rows 13-17) east along row 15
//      to the wedge behind the middle pillars (13-15, row 11): x 12-15, rows 12-17;
//   2. from there, the long one: east along row 13 to the east pocket, behind the pillars at (23-24, 10-11):
//      x 24-28, rows 12-13, and x 26-28 below. About a third of a second to spare;
//   3. north up the east wall, round the fallen pillars at (27-28, 8), into the door (or the door's corner, in
//      the lee of the pillars at 23-24, rows 3-5).
// Caught, it's a white wash and back to the last safe stop; nothing hurts. The middle wedge is NOT a safe
// stop: caught on run 2, you start again from the arrival. Safe stops (`lampSafe`): the arrival, the east
// pocket, the door's corner.
// SILENCE FIRST: the room has no music on the way in. Deep in the east pocket (x 26-28, rows 15-16) the scene
// `lastlight_song` plays and the song comes in; after that it plays here.
//   - The lamp is the prop `c5_long_lantern` on its tile (15,3); the lamp's own art is off.
//   - No monsters (the beam is the room's trouble). Purse 250 in the east pocket (28,13). The chest by the
//     west wall (1,9) is out in the open: in and out between beams, if you want it.
// Tile key (see src/overworld/coastTiles.js, lastlight, indoors):
//   #  wall top (solid)   h  black brick (solid)   H  lamp niche   6  slit window   .  flagstones
//   I  iron pillar (solid; stops the beam)   J  the same pillar broken off short (solid; stops the beam
//      just the same: only its look differs)   D  the door up   o  the door down
// (draft).

import { LIFE5_PROPS } from '../lifePass5.js';

export const LASTLIGHT_UPPER = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'lastlight_upper',
  // The room's name, for the Room Editor.
  name: 'THE UPPER HALL',
  // The region it's in (src/data/areas.js): the title card, the storm look and the battle background.
  area: 'lastlight',
  // Silent on the way in; "The Long Climb" comes in partway across (scene lastlight_song).
  music: null,
  musicAfter: { scene: 'lastlight_song', song: 'lastlight' },
  ambience: 'last_light',
  indoors: true,
  vesWell: true,
  // After the chapter (the_light_answers): the storm is over. The wind's howl through the slit
  // windows goes, the signal lamp has stopped (its `until` below) and stands cold.
  calmAfter: { scene: 'the_light_answers', ambience: 'calm_tower' },

  // (draft, 30 Nov 2026, A8) Rebuilt for pressure: the pillars stand alone now, far from the lamp, so each
  // throws only a thin shadow, and the floor between is open to the beams. See the header.
  tiles: [
    '##############################',
    '#hhhhhhhhhhhhhhhhhhhhhhhhhhhh#',
    '#hhhhHhhhh6hhhhhhhhhh6hhHhDDh#',
    '#q.......:::.:oooo.....II...q#',
    '#.q.I...::.:::oooo.....IJ...:#',
    '#.......:.....::::......II...#',
    '#q.J...::..........:........I#',
    '#..........,.......:........:#',
    '#.....::.........:::.......JJ#',
    '#....::.......::::.:........:#',
    '#...::.......::.....::.JI...J#',
    '#............JII.......I.....#',
    '#...::.....::........::......#',
    '#....JI....:..........::....q#',
    '#.....I.::............:::...q#',
    '#.......:...................q#',
    '#.::....:........:....::..::q#',
    '#.:..::::........::::::....qq#',
    '##oo##########################',
  ],

  // Where the player starts, in tile coordinates: the south-west strip, out of the beam.
  playerStart: { x: 2, y: 16 },

  doors: [
    // Back down to the gallery.
    { x: 2, y: 18, w: 2, h: 1, to: 'lastlight_gallery', spawn: { x: 30, y: 4 } },
    // Up to the lamp room.
    { x: 26, y: 2, w: 2, h: 1, to: 'lastlight_lamp', spawn: { x: 10, y: 12 } },
  ],

  // The song comes in on the east pocket (see `musicAfter`), or, if you've gone round it, at the
  // latest on the step under the door (the shadowed corner, safe from the lamp): it can't be missed.
  // (draft, 30 Nov 2026, A8) The east pocket's trigger is deep in its shadow, so the friends behind you are in
  // the dark too when it plays.
  cutscenes: [
    { x: 26, y: 15, w: 3, h: 2, scene: 'lastlight_song' },
    { x: 26, y: 3, w: 2, h: 1, scene: 'lastlight_song' },
  ],

  // The signal lamp, until the storm ends: (draft, 30 Nov 2026, A8) two lenses back to back, so two beams,
  // and a turn every 5.1 seconds (was one beam, eight seconds): a beam over any spot every 2.6 seconds.
  lamps: [
    { x: 15, y: 3, speed: 65, spread: 24, range: 20, art: false, until: 'the_light_answers' },
    { x: 15, y: 3, speed: 65, start: 180, spread: 24, range: 20, art: false, until: 'the_light_answers' },
  ],
  // Only three safe stops now (draft, 30 Nov 2026, A8): the arrival's shadow, the east pocket, the door's corner.
  // The pocket behind the middle pillars is NOT one: seen on the long run east, you start again from the arrival.
  // (draft, 30 Nov 2026, A8) `lampSafeAll`: a stop only counts once all three of you are standing in it.
  lampSafeAll: true,
  lampSafe: [
    { x: 2, y: 15, w: 4, h: 3 },
    { x: 25, y: 12, w: 4, h: 2 },
    { x: 26, y: 14, w: 3, h: 3 },
    { x: 26, y: 3, w: 3, h: 2 },
  ],
  lampText: { first: 'lamp_seen', again: 'lamp_seen_again' },

  textFile: 'interactions/lastlight.txt',
  props: [
    // (22 Nov 2026, draft) A chest against the west wall.
    { sprite: 'c5_chest', x: 1, y: 9, text: 'upper_chest', gives: 'lamp_room_cocoa', taken: { sprite: 'c5_chest_open', text: 'chest_empty' } },
    // The signal lamp, on its pillar by the north wall.
    { sprite: 'c5_long_lantern', x: 15, y: 3, text: 'upper_lamp', animation: 'c5_long_lantern', speed: 0.3, until: 'the_light_answers' },
    // After the chapter: stopped, and out.
    { sprite: 'c5_long_lantern_cold', x: 15, y: 3, text: 'upper_lamp_after', after: 'the_light_answers' },
    // The storm has been at the hall for a long time: rain blown in at the slit windows lies in
    // puddles under them, the walls are cracking and shedding stones, the floor is split where
    // the sea comes up through it, and a keeper's lantern lies where it was dropped. All flat,
    // so nothing here stops the beam or adds a shadow.
    { sprite: 'c5_puddle', x: 9, y: 3, flat: true, walkable: true },
    { sprite: 'c5_puddle', x: 21, y: 4, flat: true, walkable: true },
    { sprite: 'c5_rubble', x: 4, y: 3, flat: true, walkable: true },
    { sprite: 'c5_rubble', x: 28, y: 4, flat: true, walkable: true },
    { sprite: 'c5_rubble', x: 1, y: 12, flat: true, walkable: true },
    { sprite: 'c5_floor_crack', x: 7, y: 9, flat: true, walkable: true },
    { sprite: 'c5_floor_crack', x: 18, y: 13, flat: true, walkable: true },
    { sprite: 'c5_floor_crack', x: 26, y: 9, flat: true, walkable: true },
    { sprite: 'c5_floor_crack', x: 12, y: 16, flat: true, walkable: true },
    { sprite: 'c5_puddle', x: 14, y: 10, flat: true, walkable: true },
    { sprite: 'c5_lantern_fallen', x: 20, y: 13, flat: true, walkable: true },
    { sprite: 'c5_puddle', x: 15, y: 17, flat: true, walkable: true },
    { sprite: 'c5_net_torn', x: 5, y: 17, flat: true, walkable: true },
    { sprite: 'c5_rubble', x: 24, y: 17, flat: true, walkable: true },
    // (2026-11-08b) The ranks of pillars are old: some have lost their crowns (J), and the crowns lie
    // where they fell, flat on the flags (nothing new stands in the beam's way). Pipes, the tide's
    // marks, chains and a lamp bracket on the north wall; oil from the dropped lantern; kelp and a
    // drain grating where the sea comes up.
    { sprite: 'll_pillar_fallen', x: 5, y: 8, flat: true, walkable: true },
    { sprite: 'll_pillar_fallen', x: 15, y: 8, flat: true, walkable: true },
    { sprite: 'll_pillar_fallen', x: 9, y: 12, flat: true, walkable: true },
    { sprite: 'll_pillar_fallen', x: 22, y: 16, flat: true, walkable: true },
    { sprite: 'll_oil_spill', x: 21, y: 13, flat: true, walkable: true },
    { sprite: 'll_kelp_drag', x: 25, y: 14, flat: true, walkable: true },
    { sprite: 'll_grating', x: 18, y: 10, flat: true, walkable: true },
    { sprite: 'll_grating', x: 3, y: 14, flat: true, walkable: true },
    { sprite: 'll_pipes_run', x: 1, y: 2, text: 'll_pipes' },
    { sprite: 'll_pipes_valve', x: 3, y: 2, text: 'll_pipes' },
    { sprite: 'll_tide_marks', x: 7, y: 2, text: 'll_tide_marks' },
    { sprite: 'll_chain_hook', x: 12, y: 2, text: 'll_chain_hook' },
    { sprite: 'll_lamp_bracket', x: 18, y: 2, text: 'll_lamp_bracket' },
    { sprite: 'll_pipe_riser', x: 22, y: 2, text: 'll_pipes' },
    { sprite: 'll_chain_hook', x: 25, y: 2, text: 'll_chain_hook' },
    { sprite: 'gold_pouch', x: 28, y: 13, text: 'upper_pouch', gold: 250, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    ...(LIFE5_PROPS['lastlight_upper'] ?? []),
  ],
  tileTexts: { '#': 'll_wall', h: 'll_wall', H: 'll_niche', 6: 'll_window', D: 'upper_door', o: 'll_door', '.': 'll_floor', I: 'upper_pillar', J: 'upper_pillar_broken' },

  // None: the beam is the trouble here.
  npcs: [],
};
