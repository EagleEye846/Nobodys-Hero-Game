// THE WATER GATE: the way into Cinderford off the Ashwater's ford. A quay
// along the grey river, the town wall, and the gatehouse arch with its portcullis stuck low. Its winch is in
// the little room in the wall, and ash has drifted into the doorway: Ves gusts it clear (the room's light
// puzzle), and the winch winds the portcullis up. Then the first street. No monsters.
// (draft, 25 November 2026)
// (draft, 30 Nov 2026, A2) Made hard (Patrick: "too easy"). The pawl on the winch has rusted off, so the portcullis
// won't stay up: wound up, it runs back down 2.6 s later (`springs`, springLevers.js; the clock waits while you
// read). And the quay yard is choked with fallen masonry: one twisting lane, two rows (5 and 7) joined at the west
// end (x 3) and to the road at the east end of the lower one (x 11). Round the long way from the winch to the gate is
// 24 steps: too far even running. The short way is the gap at x 7 between the two rows, choked with a heap of ash.
// So: blow the doorway heap into the winch room (as before); then blow the gap heap out of the way from the right
// side: from row 7, up, it rides over row 5 into the little recess behind it (x 7, row 4) and the gap is clear;
// from row 5, down, it lands in row 7 and cuts you off from the road (blown on east it jams the corner): back to a
// wind post. Then wind the winch and RUN the short way (16 steps). Walked, it's down before you're there. Once
// you're through, the pawl on the town side drops in and it stays up for good (`latch`). Two wind posts, so a jam
// never shuts you in: one by the slip (x 1, row 11), one in the recess at the west end of row 5 (x 3, row 4).
// Tile key (see src/overworld/tileset.js):
//   #  wall top (solid)         W  wall face (solid)
//   .  floor                    R  fallen stones (solid)
//   ~  water (solid)            D  doorway (walk through it; see `doors`)
//   :  dirt path                O  boulder (solid)
//   a  log cabin wall (solid)   w  cabin wall with a lit window (solid)
//   X  Hollin's cobbles
export const FD_WATER_GATE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fd_water_gate',
  // The room's name, for the Room Editor.
  name: 'THE WATER GATE',
  // The region it's in (see src/data/areas.js): names the title card you see
  // on arriving from another region, and picks the battle background.
  area: 'ashroad',
  // The song that plays here (a file in src/data/music/).
  music: 'cinderford',
  // The sounds of the place, under the song (see AMBIENCES in src/audio/music.js).
  ambience: 'ash_waste',
  // Lit only by what's lit in it (see src/overworld/lamplight.js).
  lamplight: { tint: '40, 34, 30' },
  // The weather over the room (see src/overworld/weather.js).
  weather: { kind: 'ash_thin', flakes: 0.45, haze: 0.35 },
  titleArea: 'cinderford',
  tileLook: 'cinder',
  battleArea: 'cinderford_square',
  vesWell: true,

  tiles: [
    '##################################',
    '##################################',
    '##################################',
    '#WwWWWWWWWWw######################',
    '#RR.RRR.RRRRW..###################',
    '#RR.........D..###################',
    '#RR.RRR.RRRR######################',
    '#RR.........####WWawWWWWWaWWwWWWW#',
    'WRRRRRRRRRR.WWWWXXXXXXXXXXXXXXXXXW',
    ':.::::::::::::::::::::::::::::::::',
    ':.::::::::::::::::::::::::::::::::',
    '#..XXXXXXX..####XXXXXXXXXXXXXXXXX#',
    '#..XXXXXXX..####XXXXXXXXXXXX...O.#',
    '#..XXXXXXX..################..R..#',
    '#..XXXXXXX..######################',
    '~~~~~~~~~~~~######################',
    '~~~~~~~~~~~~######################',
    '~~~~~~~~~~~~######################',
    '~~~~~~~~~~~~######################',
    '##################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 2, y: 10 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'rv_the_ford', spawn: { x: 28, y: 3 } },
    { x: 33, y: 9, w: 1, h: 2, to: 'fd_market_cross', spawn: { x: 1, y: 10 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (draft, 30 Nov 2026) Just inside the gate, the first time through: a small moment, once (src/data/scenes/ch6Moments.js).
    { x: 16, y: 9, w: 1, h: 2, scene: 'the_pawl_drops', until: 'the_empty_town' },
  ],

  // Things you can press Z on. `text` names a section of this room's text file;
  // `npc` names a file in text/npcs/; `shop` a shop in src/data/shops.js; `save` a save point.
  textFile: 'interactions/cinderford.txt',
  props: [
    { sprite: 'fd_portcullis', x: 13, y: 9, text: 'portcullis', opensWith: ['portcullis'], openText: 'portcullis_open', openLook: 'fd_portcullis_up' },
    { sprite: 'fd_portcullis', x: 13, y: 10, text: 'portcullis', opensWith: ['portcullis'], openText: 'portcullis_open', openLook: 'fd_portcullis_up' },
    // (draft, 30 Nov 2026, A2) The winch won't hold: up for 2.6 s, then down again, till you're through (springLevers.js).
    { sprite: 'fd_winch', x: 13, y: 4, text: 'winch', lever: 'portcullis', springs: { seconds: 2.6, latch: [14, 8, 32, 13], said: 'portcullis_drops' } },
    { sprite: 'ar_drift', x: 12, y: 5, text: 'heap', heap: 1 },
    // The heap in the gap between the yard's two rows (the short way to the gate), and the wind post by the slip.
    { sprite: 'ar_drift', x: 7, y: 6, text: 'heap', heap: 1 },
    { sprite: 'ar_windpost', x: 1, y: 11, ashReset: true, text: 'windpost', animation: 'ar_windpost', speed: 0.4 },
    { sprite: 'ar_windpost', x: 3, y: 4, ashReset: true, text: 'windpost', animation: 'ar_windpost', speed: 0.4 },
    { sprite: 'ar_boat', x: 4, y: 14, text: 'quay_boat' },
    { sprite: 'fd_sign_bracket', x: 18, y: 8, walkable: true, decor: true },
    { sprite: 'fd_pillar_box', x: 21, y: 8, text: 'pillar_box' },
    { sprite: 'cl6_tuft', x: 7, y: 5, walkable: true, decor: true },
    { sprite: 'al_pump', x: 2, y: 12, decor: true },
    { sprite: 'cl6_woodpile', x: 27, y: 8, decor: true },
    { sprite: 'rv_reeds_b', x: 10, y: 14, walkable: true, decor: true },
    { sprite: 'cl6_crow', x: 9, y: 12, animation: 'cl6_crow', speed: 0.3, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 8, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 20, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 19, y: 11, walkable: true, flat: true, decor: true },
  ],

  // Words for tiles, shown when you press Z on them: `looks` for one spot,
  // `tileTexts` for every tile of a kind (by its letter). Both name sections
  // of the text file, like signs.
  looks: [],
  tileTexts: { R: 'masonry' },

  // Enemies wandering the room, by their file name in src/data/enemies/.
  // patrol is the leftmost and rightmost tile they walk between. `behaviour`
  // is how they move (see BEHAVIOURS in src/overworld/npc.js); hiding ones go
  // just above a tall pillar or statue, and `reach` is how many tiles away they
  // leap from.
  npcs: [],
};
