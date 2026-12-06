// THE WHITE OUT: an open saddle between two downs, and the ash comes up off it so thick in the wind you
// can see about a tile round you. Nothing else here: that's the point. Far off to the east, the Watch's
// light, steady through it. THE WHITEOUT (downs.js): the firm way across winds; off it the drift lies deep,
// and step into that and you flounder, and you're back on the last firm ground. Face the open air and press
// Z: Ves gusts it clear round you for a few seconds, and you can see the way. Whitewashed marker stones with
// red rags stand off the way here and there, and show through. A pugil hare boxes in the storm.
// (draft, 24 November 2026)
// (draft, 30 Nov 2026, A3: made hard) THE FIRM WAY IS ONE STEP WIDE now, an old drove road worn down to a
// single line of hard ground, turning every few steps, with false ends going off it (two or three steps of
// firm that end in the drift). Gust, read the next stretch while it's clear, walk it. And floundering costs
// more here (downs.js `whiteout.back: 'marker'`): you're put back at the last marker stone you passed, not
// a step back. The markers stand right beside the way now (at 14,10, 22,9, 28,13, 34,9 and 37,9), so
// they're both the guide and where you start again.
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_WHITEOUT = {
  id: 'dn_whiteout',
  name: 'THE WHITE OUT',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_flats',
  weather: { kind: 'ash_storm', flakes: 1.3, haze: 0.7, gusts: 1.6, embers: 0, squalls: 1 },
  // The rest of the downs have a clear sky (daylight.js); in the whiteout there's no sky to see.
  dayNight: 'veiled',
  battleArea: 'ashroad_flats',
  vesWell: true,
  // The whiteout (downs.js): the Watch's light at the east edge.
  // (30 Nov 2026) Floundering puts you back at the last marker stone you passed.
  whiteout: { glow: [39, 10], back: 'marker' },
  wind: { dir: 'right' },

  tiles: [
    '########################################',
    '#WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW#',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq#',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq#',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq#',
    '#qqqqqqqqqqqqqqqqqqqq,qqqqqqqqqqqqqqqqq#',
    '#qqqqqqqqqqqqqqqqqqqq,qqqqqqqqqqq,qqqqq#',
    '#qqqqqqqqq,qqqqqqqqqq,,,,,qqqqqqq,qqqqq#',
    '#qqqqqqqqq,qqqqqqqqqq,qqq,qqqqqqq,,,,,q#',
    'Wqqqqqqq,q,,,,qqqqqqq,qqq,qqqqq,q,qq,qqW',
    ',,,,,,,q,q,qq,qqqqqqq,qqq,,,qqq,q,qq,,,,',
    ',,,,,,,,,q,qq,,,,qq,q,qqq,q,qqq,,,qqq,,,',
    '#qqqq,,q,q,qq,qq,qq,q,qqq,q,qqq,qqqqqqq#',
    '#qqqqqqq,q,qq,qq,qq,,,qqqqq,qqq,qqqqqqq#',
    '#qqqqqqq,,,qqqqq,qq,qqqqqqq,,,,,qqqqqqq#',
    '#qqqqqqqqqqqqqqq,qq,qqqqqqq,qqqqqqqqqqq#',
    '#qqqqqqqqqqqqqqq,,,,qqqqqqq,qqqqqqqqqqq#',
    '#qqqqqqqqqqqqqqq,qqqqqqqqqqqqqqqqqqqqqq#',
    '#qqqqqqqqqqqqqqq,qqqqqqqqqqqqqqqqqqqqqq#',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq#',
    '########################################',
    '########################################',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'dn_beacon_hill', spawn: { x: 34, y: 3 } },
    { x: 39, y: 10, w: 1, h: 2, to: 'wt_yard', spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [
    // (draft, 5 Dec 2026) Rows 2-19, wall to wall: the drift either side of the road went round it.
    { x: 3, y: 2, w: 1, h: 18, scene: 'into_the_whiteout' },
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // Marker stones, right beside the firm way (they show through the storm). (30 Nov 2026) Each one you pass is
    // where a flounder puts you back (downs.js).
    { sprite: 'dn_marker', x: 5, y: 9, marker: true, animation: 'dn_marker', speed: 0.2, text: 'marker' },
    { sprite: 'dn_marker', x: 14, y: 10, marker: true, animation: 'dn_marker', speed: 0.2, text: 'marker' },
    { sprite: 'dn_marker', x: 22, y: 9, marker: true, animation: 'dn_marker', speed: 0.2, text: 'marker' },
    { sprite: 'dn_marker', x: 28, y: 13, marker: true, animation: 'dn_marker', speed: 0.2, text: 'marker' },
    { sprite: 'dn_marker', x: 34, y: 9, marker: true, animation: 'dn_marker', speed: 0.2, text: 'marker' },
    { sprite: 'dn_marker', x: 37, y: 9, marker: true, animation: 'dn_marker', speed: 0.2, text: 'marker' },
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // A pugil hare on the firm way's low stretch (x 17-19, row 16): it can't flounder. (30 Nov 2026: moved
  // onto the new one-step way.)
  npcs: [
    { enemy: 'pugil_hare', x: 18, y: 16, patrol: [17, 19], behaviour: 'patrol' },
  ],
};
