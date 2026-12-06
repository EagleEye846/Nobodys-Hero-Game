// (draft, 24 November 2026) Chapter 6's High Downs and the Watch (area 9 and its hub, 9a): every scene in
// one file, so the scenes index needs only the one line. The hero never speaks. Ves is dry, Bramble is loud,
// and neither knows anything before they've seen it. Nobody here remembers or tells of any of the six: the
// only sign of one is the goat's marks on the shepherd's hut (a look, not a scene). The Watch's log never
// shows a year. Ferris gets his one short extra appearance on Beacon Hill.

const VES = (x, y) => ({ id: 'ves', look: 'prop:vesper_stand', x, y, portrait: 'vesper', plays: 'vesper' });
const BRAMBLE = (x, y) => ({ id: 'bramble', look: 'prop:bramble_stand', x, y, portrait: 'bramble', plays: 'bramble' });

// UP ON THE DOWNS (dn_chalk_track, the band across the track at x 6, the way up out of the heaps): out onto
// the open turf. The first wind, and the biggest sky. (Animated 27 Nov 2026, draft: the wind shoves them, Ves's
// umbrella tugs, Bramble turns round and round, the camera finds the tower.) Walks keep to the track, x 6-10,
// rows 11-13 (the gustling is at x 8-14, row 15).
export const UP_ON_THE_DOWNS = {
  id: 'up_on_the_downs',
  room: 'dn_chalk_track',
  once: true,
  actors: [
    VES(5, 12), BRAMBLE(5, 13),
    // (draft, 29 Nov 2026) Ferris, glimpsed: in from the east road (off the map's edge), up by the tower, gone.
    { id: 'tatter', look: 'anim:hd_tatter_walk_left', x: 33, y: 6, portrait: 'tatter', animation: 'hd_tatter_walk_left', speed: 0.12, hidden: true },
  ],
  steps: [
    { do: 'walk', who: 'player', to: { x: 9, y: 12 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 8, y: 11 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 13 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'sound', name: 'whoosh' },
    { do: 'act', who: 'ves', act: 'brace', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 9, y: 13 }, pace: 60, ease: 'out' },
    { do: 'say', text: "The track comes up out of the spoil heaps onto open turf, and the wind takes hold of you, all at once, and doesn't let go." },
    { do: 'say', text: "It has blown the tops bare. The old turf shows through, pale as straw, and the chalk under it, white. The ash is all down in the hollows." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}Ves! The GROUND! It's nearly GREEN!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}It's grey-green. Let's not get carried away." },
    // He turns all the way round, to see all of it.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'wait', seconds: 0.25 },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'wait', seconds: 0.25 },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'wait', seconds: 0.25 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: "{awed}There's so MUCH sky. It goes all the way down to the ground. On EVERY side." },
    { do: 'sound', name: 'whoosh' },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'act', who: 'ves', act: 'brace' },
    { do: 'say', who: 'ves', text: "{surprised}Hold on to something. Not me. My umbrella wants to go back down." },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'camera', to: { x: 22, y: 5 }, ease: 'both' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'ves', text: "{surprised}...There's a tower. On the top, there. With a basket on it." },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{glee}Somebody lives up here!" },
    { do: 'say', who: 'ves', text: "{bored}Somebody built it. That's not the same thing." },
    // (draft, 29 Nov 2026, Patrick: Ferris should show up here) A glimpse of Ferris, far off by the tower, too far
    // to hear. He strides in off the east road, stops to strike a pose at the view nobody's watching him in, and
    // strides off again, the way he came: ahead of them, as ever. Keeps to the top, x 24-33, rows 4-6.
    { do: 'appear', who: 'tatter', instant: true },
    { do: 'walk', who: 'tatter', to: { x: 26, y: 5 }, pace: 30 },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.2 },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}That's FERRIS! Up by the tower! FERRIS!" },
    { do: 'sound', name: 'whoosh' },
    { do: 'say', text: "The wind takes the shout and throws it the other way, down into the heaps. Up on the hill, Ferris goes on admiring the view." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}He's posing. There's nobody up there. He's posing for the clouds." },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_walk', speed: 0.12 },
    { do: 'walk', who: 'tatter', to: { x: 33, y: 6 }, pace: 30 },
    { do: 'leave', who: 'tatter', instant: true },
    { do: 'say', who: 'bramble', text: "{determined}He's ahead of us. Again." },
    { do: 'say', who: 'ves', text: "{smile}He's always ahead of us. It's the only direction he knows." },
    { do: 'camera', ease: 'both' },
  ],
};

// THE WIND GAP (dn_wind_gap; made optional 27 Nov 2026, draft): Z on the flat thorn tree (22,10). The wind
// through the notch. Bramble leans back into it the way Ves shows him, and the wind stops. Walks keep to
// x 19-21, rows 9-11 (the hare patrols row 12 from x 23, the gustling row 15).
export const THE_WIND_GAP = {
  id: 'the_wind_gap',
  room: 'dn_wind_gap',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" tree goes (`until`).
  sees: ['the_wind_gap'],
  actors: [VES(20, 9), BRAMBLE(21, 11)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 21, y: 10 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 20, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 21, y: 11 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'sound', name: 'whoosh' },
    { do: 'say', text: "A hawthorn grows flat along the bank, every branch pointing the way the wind goes, as if it's been told off. The wind comes through the gap behind you like water through a weir." },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 11 }, pace: 70, ease: 'out' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: "{scared}It's PUSHING me!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'brace' },
    { do: 'say', who: 'ves', text: "{determined}Lean back into it. Like this." },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: "{determined}Like THIS?" },
    // And the wind stops. Just for a moment. Just long enough.
    { do: 'sound', name: 'stillAir' },
    { do: 'wait', seconds: 0.6 },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 21, y: 11 }, ease: 'in', arc: 5, pace: 40 },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'whoosh' },
    { do: 'say', who: 'ves', text: "{laughing}...Not like that." },
    { do: 'say', who: 'bramble', text: "{grin}I meant to. I'm doing the tree." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'say', who: 'ves', text: "{bored}The tree's doing it better." },
  ],
};

// BEACON HILL, at the foot of the hill (dn_beacon_hill; made optional 27 Nov 2026, draft): Z on the old
// fingerpost at the foot of the west path (6,18). Bramble reads it (WATCH. Watch what?), then looks up and
// up the hill at the tower, and further up, and goes over backwards. Walks keep to x 3-7, rows 17-20 (the
// gustling is on the low road, x 9-22, row 18).
export const BEACON_HILL_FIRST = {
  id: 'beacon_hill_first',
  room: 'dn_beacon_hill',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" fingerpost goes (`until`).
  sees: ['beacon_hill_first'],
  actors: [VES(4, 19), BRAMBLE(7, 19)],
  steps: [
    { do: 'walk', who: 'ves', to: { x: 4, y: 18 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 7, y: 19 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "An old fingerpost with one arm left, pointing up the hill. The words on it have worn off, all but one, cut deep: WATCH." },
    { do: 'say', who: 'bramble', text: "{thinking}Watch WHAT?" },
    { do: 'say', who: 'ves', text: "{bored}Where you're going, probably." },
    { do: 'camera', to: { x: 14, y: 6 }, ease: 'both' },
    { do: 'say', text: "A round hill, and on the very top of it a squat tower with an iron basket on its head, packed with old furze. By the steep path up the west side, a thread of smoke comes out of the turf and the wind snatches it away." },
    { do: 'camera', ease: 'both' },
    // He follows the arm up the hill with his eyes. And further up. And further.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 7, y: 20 }, ease: 'back', arc: 6, pace: 30 },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{laughing}It's a hill, Bramble. They go up." },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', who: 'bramble', text: "{glee}There's fire in the ground! Up here as well!" },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', who: 'ves', text: "{smile}And a basket on a tower. I can't think what anybody would want with those together." },
  ],
};

// FERRIS ON BEACON HILL (draft; his one extra short appearance, between the goat's lookout and the wind
// bridge): played by downs.js the moment the beacon catches. A far tower answers. Ferris comes strutting up
// the far side from the east (off the edge of the hill, x 38), too late, to his own theme, and strikes a pose
// by the fire. (Reworked 27 Nov 2026, draft: he walks in rather than appearing; and he "helps" the beacon,
// fanning it with his shield till it nearly goes out.) Still bluster, with the crack showing. Walks keep to
// the top, x 15-38, rows 3-5 (the gustling is down on the low road).
export const FERRIS_ON_BEACON_HILL = {
  id: 'ferris_on_beacon_hill',
  room: 'dn_beacon_hill',
  once: true,
  actors: [
    VES(15, 4),
    BRAMBLE(19, 4),
    { id: 'tatter', look: 'anim:hd_tatter_strut_left', x: 38, y: 4, portrait: 'tatter', animation: 'hd_tatter_strut_left', speed: 0.12, hidden: true },
  ],
  steps: [
    { do: 'walk', who: 'player', to: { x: 17, y: 5 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 15, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 19, y: 5 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'sound', name: 'flare' },
    { do: 'say', text: "The old furze in the cage catches all at once with a roar, and the fire stands up out of it taller than the tower, leaning in the wind." },
    { do: 'camera', to: { x: 28, y: 3 } },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', text: "And far off to the east, on the highest down, a long way away... a light comes up. Somebody has lit a fire to answer." },
    { do: 'say', who: 'bramble', text: "{surprised}It ANSWERED!" },
    // Up the far side, puffing, and in.
    { do: 'say', who: 'tatter', text: "{shout}Hold! HOLD that beacon! Nobody light it till I'm... hff... THERE!" },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'music', song: 'ferris' },
    { do: 'appear', who: 'tatter', instant: true },
    { do: 'walk', who: 'tatter', to: { x: 22, y: 4 }, pace: 74, keep: true },
    { do: 'camera', to: { x: 20, y: 4 } },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_flourish', speed: 0.11, once: true, seconds: 0.95 },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', text: "A small fox in a great many coats comes strutting up the far side of the hill, out of breath, and plants himself by the fire with his sword up." },
    { do: 'say', who: 'tatter', text: "{proud}BEHOLD. The beacon. Lit. By a hero." },
    { do: 'face', who: 'bramble', at: 'tatter' },
    { do: 'say', who: 'bramble', text: "{angry}WE lit it!" },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_talk', speed: 0.22 },
    { do: 'say', who: 'tatter', text: "{proud}And I supervised. Though it's a touch feeble, isn't it? A hero's beacon ought to ROAR. Stand back." },
    // He "helps": fans it with his shield, and it nearly goes out.
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_strut_left', speed: 0.12 },
    { do: 'walk', who: 'tatter', to: { x: 20, y: 4 }, pace: 50, keep: true },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'face', who: 'tatter', dir: 'left' },
    { do: 'act', who: 'tatter', act: 'lunge' },
    { do: 'sound', name: 'whoosh' },
    { do: 'act', who: 'tatter', act: 'lunge' },
    { do: 'sound', name: 'whoosh' },
    { do: 'act', who: 'tatter', act: 'lunge' },
    { do: 'sound', name: 'whoosh' },
    { do: 'say', text: "He flaps at the fire with his great round shield. The flames lie down flat, and shrink, and shrink, down to a sulky red glow in the bottom of the cage." },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'act', who: 'ves', act: 'startle' },
    { do: 'say', who: 'ves', text: "{angry}STOP FANNING IT." },
    { do: 'wait', seconds: 1.2 },
    { do: 'sound', name: 'flare' },
    { do: 'say', text: "...The wind gets back under it, and up it comes again." },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', who: 'tatter', text: "{proud}...ROARING. You're welcome." },
    { do: 'face', who: 'tatter', dir: 'right' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', text: "He looks at the far light a moment too long." },
    { do: 'say', who: 'tatter', text: "{sad}...Somebody's still up." },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_strut', speed: 0.1 },
    { do: 'walk', who: 'tatter', to: { x: 38, y: 4 }, pace: 95, keep: true },
    { do: 'leave', who: 'tatter', instant: true },
    { do: 'music', song: 'downs' },
    { do: 'say', text: "And he's away down the far side, fast, east, towards the light." },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: "{bored}...He didn't even get here first." },
    { do: 'camera' },
  ],
};

// INTO THE WHITE OUT (dn_whiteout, the band at x 3 across the way in). (Animated 27 Nov 2026, draft: Bramble
// loses Ves while standing next to her; the camera looks ahead to the light.) Walks keep to x 2-4, rows 10-12
// (the hare is out at x 20-25).
export const INTO_THE_WHITEOUT = {
  id: 'into_the_whiteout',
  room: 'dn_whiteout',
  once: true,
  actors: [VES(2, 10), BRAMBLE(2, 11)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 4, y: 10 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 3, y: 10 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 3, y: 11 } },
    { do: 'sound', name: 'whiteout' },
    { do: 'say', text: "Out on the open saddle the wind gets under the ash and lifts it, all of it, and then there's nothing. Not the ground. Not the sky. Hardly your own hands." },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'say', who: 'ves', text: "{scared}I can't see the end of my own umbrella." },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'walk', who: 'bramble', to: { x: 3, y: 12 }, pace: 20 },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', who: 'bramble', text: "{scared}Ves? VES?" },
    // She's right behind him.
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'walk', who: 'ves', to: { x: 3, y: 11 }, pace: 40 },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'clack' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'ves', text: "{bored}Here. Where I've been the whole time. Hold on to my coat." },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 14, y: 10 }, ease: 'both' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "Far off ahead, through all of it, one light. Steady. It doesn't move." },
    { do: 'camera', ease: 'both' },
    { do: 'say', who: 'ves', text: "{determined}...There's a light. Walk at it." },
  ],
};

// THE WATCH (wt_yard, the band at x 3 across the way in): in out of the white, into the Watch's yard.
// (Animated 27 Nov 2026, draft: the camera walks the yard; Bramble wipes his feet.)
export const THE_WATCH = {
  id: 'the_watch',
  room: 'wt_yard',
  once: true,
  actors: [VES(2, 10), BRAMBLE(2, 11)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 6, y: 10 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 5, y: 10 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 5, y: 11 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'act', who: 'ves', act: 'shiver', wait: false },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', text: "Walls come up out of the white, flint walls, and then you're inside them and the wind is outside, and you can see." },
    { do: 'camera', to: { x: 14, y: 8 }, ease: 'both' },
    { do: 'say', text: "A walled yard on the top of the highest down. A round tower of flint at its head, and two low cottages under grey thatch. Smoke from a chimney. Glass bells in rows behind a wall, catching the light." },
    { do: 'camera', to: { x: 21, y: 9 }, ease: 'both' },
    { do: 'say', text: "Behind a trestle under the eaves, a barn owl looks up, blinks very slowly, and calls across: \"Out of THAT? Mother'll want that written in the book.\"" },
    { do: 'camera', ease: 'both' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}We're going in a BOOK!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}Wipe your feet first. Books are fussy." },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'stepAsh' },
  ],
};

// THE DEW POND (dn_dew_pond; made optional 27 Nov 2026, draft): Z on the ripples at the pond's west edge
// (11,8). Ves leans over the still water to look at herself; Bramble lies on his front and drinks like a
// horse, and his slurping breaks her reflection up. Then he has drunk so much sky he gets the hiccups.
// Walks: you stand at (10,8) or (11,7); Ves goes round by (10,6) to (12,6), Bramble to (10,9). No monsters.
export const THE_DEW_POND = {
  id: 'the_dew_pond',
  room: 'dn_dew_pond',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the ripples go (`until`).
  sees: ['the_dew_pond'],
  actors: [VES(9, 7), BRAMBLE(9, 9)],
  steps: [
    { do: 'walk', who: 'ves', to: { x: 10, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 9 }, ease: 'settle' },
    { do: 'walk', who: 'ves', to: { x: 12, y: 6 } },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: "A pond in a round hollow, still as a plate, with the whole sky in it. Look down, and it's clear right to the bottom. Not one speck of ash." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'act', who: 'ves', act: 'crouch', wait: false },
    { do: 'say', text: "Ves leans over the still part to look at herself, and puts her fringe straight. Bramble gets down on his front and drinks out of it like a horse." },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'splash' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'splash' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'splashes' },
    { do: 'say', text: "Loudly. The ripples go right across the pond and break her into bits." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}...I was using that." },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'splash' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'ves', text: "{bored}Breathe, Bramble." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'ves', act: 'stand', wait: false },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{glee}It's COLD! It's cold and it hasn't got ANY ash in..." },
    // Hic.
    { do: 'sound', name: 'squeak' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: "{surprised}...HIC." },
    { do: 'sound', name: 'squeak' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{sheepish}I think I drank too much sky. HIC." },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: "{laughing}Then hold your breath and count to fifty." },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'wait', seconds: 1.4 },
    { do: 'sound', name: 'squeak' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{sheepish}...I got to three." },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'act', who: 'ves', act: 'crouch' },
    { do: 'sound', name: 'splash' },
    { do: 'say', who: 'ves', text: "{smile}Go and hiccup over there, then. It's my turn." },
    { do: 'act', who: 'ves', act: 'stand' },
    { do: 'sound', name: 'squeak' },
    { do: 'act', who: 'bramble', act: 'hop' },
  ],
};

// THE SHEPHERD'S STORE (secret_long_barrow, the band across the chamber at row 7, just in from where you
// come down): the chamber under the long barrow. (Animated 27 Nov 2026, draft: they come in and up to the
// store; Bramble reads the slate on the crook.) Walks keep to x 6-10, rows 4-7; no monsters.
export const THE_SHEPHERDS_STORE = {
  id: 'the_shepherds_store',
  room: 'secret_long_barrow',
  once: true,
  actors: [VES(7, 8), BRAMBLE(9, 8)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 8, y: 5 }, pace: 36, wait: false },
    { do: 'walk', who: 'ves', to: { x: 6, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 6 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', text: "Down through the vent, into the dark under the barrow, and the dark is dry. It smells of chalk and old wool." },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "On the wall, a coat hung on a peg driven into the chalk. A crook against it. A sack, a crock with a slate for a lid." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: "{surprised}Somebody LIVED down here?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}Somebody kept their things down here. It's the only dry place for miles." },
    { do: 'walk', who: 'bramble', to: { x: 9, y: 4 }, pace: 40 },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: "There's a slate tied to the crook with string. The words on it are cut, not chalked, so they'd last: FOR WHOEVER MINDS THEM NEXT." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{sad}There aren't any sheep left to mind." },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{smile}Take it anyway. You never know what'll turn up wanting minding." },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 6 }, pace: 40 },
  ],
};

// THE SHEEPFOLD (dn_sheepfold; made optional 27 Nov 2026, draft): Z on the fold's gate (15,15), from the
// south side. Bramble tries the shepherd's knot (no chance), puts his eye to a crack in the gate, and
// something inside puts its snout to the same crack. Walks keep to rows 16-17, x 12-18, outside the wall
// (the furzepigs are inside, x 14-19, rows 9-11; the hare is at x 24-27, row 15).
export const THE_SHEEPFOLD = {
  id: 'the_sheepfold',
  room: 'dn_sheepfold',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" gate goes (`until`).
  sees: ['the_sheepfold'],
  actors: [VES(13, 16), BRAMBLE(17, 16)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 15, y: 16 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 13, y: 16 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 17 } },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 16 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', text: "A round fold walled with flint, out on the open down. Its gate is still shut, tied with a shepherd's knot." },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'creak' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'creak' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: "{determined}Nnnngh. Who TIED this?" },
    { do: 'say', who: 'ves', text: "{bored}Somebody who didn't want it untied." },
    { do: 'sound', name: 'squish' },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'squish' },
    { do: 'say', text: "From inside comes a snuffling. And another snuffling. And a third." },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: "Bramble puts his eye to a crack between the boards." },
    { do: 'wait', seconds: 0.8 },
    { do: 'sound', name: 'pounce' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'act', who: 'bramble', act: 'stand' },
    // Something on the other side has put its snout to the same crack. He's round behind Ves before it blinks.
    { do: 'walk', who: 'bramble', to: { x: 17, y: 17 }, fast: true },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 17 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', who: 'bramble', text: "{scared}Something's IN there. Lots of something. It LOOKED at me. With a NOSE." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{determined}Then they'll be wanting out. Mind your ankles." },
  ],
};

// THE TWIN BEACONS (dn_twin_beacons; made optional 27 Nov 2026, draft): Z on the old fingerpost by the way in
// (5,13). Two hills and a beacon on each. Bramble sets off at a run for the far one, and finds out how far
// "far" is up here. Walks keep to row 14, x 3-11 (the gustling is at x 8-13, row 16).
export const TWIN_BEACONS_FIRST = {
  id: 'twin_beacons_first',
  room: 'dn_twin_beacons',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" fingerpost goes (`until`).
  sees: ['twin_beacons_first'],
  actors: [VES(3, 14), BRAMBLE(6, 14)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 5, y: 14 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 3, y: 14 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 15 } },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 14 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 22, y: 7 }, ease: 'both' },
    { do: 'say', text: "Two hills, a valley of dunes between, and a beacon tower on each: the near one on the west hill, the far one up on a high shelf of turf. Past it, a gate in a flint wall, and chains running up from the gate's bar into the sky." },
    { do: 'camera', ease: 'both' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}TWO fires! I'll do the far one!" },
    // Off he goes.
    { do: 'walk', who: 'bramble', to: { x: 11, y: 14 }, fast: true },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 14 }, pace: 22 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{sheepish}...It's further than it looks." },
    { do: 'say', who: 'ves', text: "{bored}Everything up here is. And there's two of them. Of course there are two of them." },
  ],
};

// THE WIND TURNS (dn_twin_beacons): played by downs.js the moment the west beacon catches. The wind turns
// round, and stays turned. (Animated 27 Nov 2026, draft: the stillness, then everyone hit by it the other way.)
export const THE_WIND_TURNS = {
  id: 'the_wind_turns',
  room: 'dn_twin_beacons',
  once: true,
  // (Played wherever you light it from: next to the west beacon, x 7-12, rows 4-7. No walks: they turn and
  // brace where they stand.)
  actors: [VES(8, 6), BRAMBLE(11, 6)],
  steps: [
    { do: 'sound', name: 'flare' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "The west beacon roars up. And the wind... drops. For a breath everything is still, and the flames stand straight up." },
    { do: 'sound', name: 'stillAir' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'wait', seconds: 0.8 },
    { do: 'sound', name: 'whoosh' },
    // (draft, 29 Nov 2026) The wind arriving the other way: a real gust through the scene.
    { do: 'gust', strength: 0.9, seconds: 2 },
    { do: 'quake', amount: 1, seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'act', who: 'ves', act: 'brace' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'say', text: "Then it comes back all at once, the other way. The fire leans west. The ash streams west. Everything that was at your back is in your face." },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: "{surprised}It's turned round." },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: "{scared}Can it DO that?" },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{determined}It just did." },
  ],
};

// THE HORSE HILL (dn_horse_hill, the band at row 19 across the way up from the drove road): the long
// hillside facing the Watch. (Animated 27 Nov 2026, draft: Bramble points, Ves tilts her head one way and the
// other, the camera follows the lines.)
export const HORSE_HILL_FIRST = {
  id: 'horse_hill_first',
  room: 'dn_horse_hill',
  once: true,
  actors: [VES(4, 21), BRAMBLE(5, 21)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 6, y: 18 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 5, y: 18 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 7, y: 18 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "A long hillside, the drift lying smooth all over it. Across the valley, small on the highest down, the Watch's tower, its fire burning." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', who: 'bramble', text: "{surprised}Ves. That hill's got a FACE on it." },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: "{surprised}Where? ...It hasn't. It's..." },
    { do: 'camera', to: { x: 19, y: 9 }, ease: 'both' },
    { do: 'say', text: "Under the drift, very faint, the ash lies a little flatter in long lines. A long line. A beak, maybe. Four short strokes hanging down." },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'wait', seconds: 0.4 },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'wait', seconds: 0.4 },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', who: 'ves', text: "{surprised}...Oh. It's a horse. A very long, very flat horse." },
    { do: 'camera', ease: 'both' },
    { do: 'act', who: 'bramble', act: 'bounce' },
  ],
};

// THE LONG MARE RISES (dn_horse_hill): played by downs.js once the last of her lines is scoured clean. She
// gets up out of the hill (her actor rises where the lines are), and the fight.
export const THE_LONG_MARE_RISES = {
  id: 'the_long_mare_rises',
  room: 'dn_horse_hill',
  once: true,
  // Wherever you finished scouring: Ves and Bramble below the horse, on the open turf.
  actors: [
    VES(18, 17),
    BRAMBLE(22, 17),
    { id: 'mare', look: 'anim:long_mare_ow_rise', x: 20, y: 12, plays: 'mare', centered: true, animation: 'long_mare_ow_lie', speed: 0.5, hidden: true },
  ],
  steps: [
    { do: 'music', song: null },
    // (29 Nov 2026, Patrick: "hero didnt move") From wherever you finished scouring, down between the other two.
    { do: 'walk', who: 'player', to: { x: 20, y: 18 }, pace: 70, wait: false },
    { do: 'camera', to: { x: 20, y: 10 } },
    { do: 'say', text: "The last of the drift goes away off the hill on the wind. Her lines lie white on the turf, all of them, clean, the way she was cut." },
    { do: 'wait', seconds: 1 },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 2, seconds: 0.5 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'act', who: 'ves', act: 'brace' },
    { do: 'say', who: 'bramble', text: "{scared}...Did the hill just MOVE?" },
    { do: 'appear', who: 'mare', at: { x: 20, y: 12 }, instant: true },
    { do: 'animate', who: 'mare', animation: 'long_mare_ow_rise', speed: 0.2, once: true, seconds: 1.8 },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 3, seconds: 0.6 },
    { do: 'animate', who: 'mare', animation: 'long_mare_ow', speed: 0.12 },
    { do: 'say', text: "The lines lift off the hillside and stand up, and the turf comes up with them, and she is a horse made of nothing but the drawing of a horse, and she is looking at you." },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 18 }, ease: 'back', pace: 36, wait: false },
    { do: 'walk', who: 'ves', to: { x: 18, y: 18 }, ease: 'back', pace: 36 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', who: 'ves', text: "{scared}She's getting UP." },
    { do: 'say', who: 'mare', text: "\"A hundred years.\"" },
    { do: 'say', who: 'mare', text: "\"A hundred years under the ash, and nobody came up with a spade. And now you come. To LOOK.\"" },
    { do: 'battle', enemy: 'long_mare', who: 'mare', spared: 'long_mare_spared', defeated: 'long_mare_beaten' },
  ],
};

// LONG MARE SPARED: scoured and looked at properly, she lies back down into the hill, clean, facing the tower.
export const LONG_MARE_SPARED = {
  id: 'long_mare_spared',
  room: 'dn_horse_hill',
  once: true,
  sees: ['long_mare_done'],
  // Wherever you finished scouring: Ves and Bramble below the horse, on the open turf.
  actors: [
    VES(18, 17),
    BRAMBLE(22, 17),
    { id: 'mare', look: 'anim:long_mare_ow', x: 20, y: 12, plays: 'mare', centered: true, animation: 'long_mare_ow', speed: 0.3 },
  ],
  steps: [
    { do: 'camera', to: { x: 20, y: 10 } },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "She stands on the hill, still, every line of her white. She turns her one round eye to the Watch, across the valley." },
    { do: 'say', who: 'mare', text: "\"...Somebody's up, at the tower.\"" },
    { do: 'say', who: 'mare', text: "\"Tell them. Spades. Every seven years. I'll be here.\"" },
    { do: 'animate', who: 'mare', animation: 'long_mare_ow_lie', speed: 0.4 },
    { do: 'sound', name: 'thud' },
    { do: 'say', text: "And she lies down into the hill the way she was drawn, galloping, facing the tower, and is chalk again." },
    { do: 'leave', who: 'mare', seconds: 1.2 },
    { do: 'say', text: "Where her hoof was, a lump of her chalk has come loose. It's warm from the sun that isn't out." },
    { do: 'give', item: 'mare_chalk' },
    { do: 'say', who: 'bramble', text: "{glee}We SCOURED her! We're scourers!" },
    { do: 'say', who: 'ves', text: "{smile}She'll want doing again in seven years. Somebody make a note." },
    { do: 'camera' },
    { do: 'music', song: 'downs' },
  ],
};

// LONG MARE BEATEN: she lies back down too, slower, and asks one thing.
export const LONG_MARE_BEATEN = {
  id: 'long_mare_beaten',
  room: 'dn_horse_hill',
  once: true,
  sees: ['long_mare_done'],
  // Wherever you finished scouring: Ves and Bramble below the horse, on the open turf.
  actors: [
    VES(18, 17),
    BRAMBLE(22, 17),
    { id: 'mare', look: 'anim:long_mare_ow_lie', x: 20, y: 12, plays: 'mare', centered: true, animation: 'long_mare_ow_lie', speed: 0.6 },
  ],
  steps: [
    { do: 'camera', to: { x: 20, y: 10 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "She has come down into the hill again, her lines spread out on the turf, her eye half shut." },
    { do: 'say', who: 'mare', text: "\"...Am I still white?\"" },
    { do: 'say', who: 'ves', text: "{thoughtful}You're still white." },
    { do: 'say', who: 'mare', text: "\"...Good. Then they'll see me from the tower.\"" },
    { do: 'leave', who: 'mare', seconds: 1.4 },
    { do: 'say', text: "She's chalk again, white on the hill, facing the Watch. Where her hoof was, a lump of her chalk has come loose." },
    { do: 'give', item: 'mare_chalk' },
    { do: 'say', who: 'bramble', text: "{sad}...We should come back. With a spade. In seven years." },
    { do: 'say', who: 'ves', text: "{smile}We'll bring two." },
    { do: 'camera' },
    { do: 'music', song: 'downs' },
  ],
};

// MABB SEES THE MARE (wt_tower, after long_mare_done; as you come in up the stair): Mabb at the telescope.
// No speech from her. (Animated 27 Nov 2026, draft: Bramble tiptoes over for a look and tiptoes back.)
export const MABB_SEES_THE_MARE = {
  id: 'mabb_sees_the_mare',
  room: 'wt_tower',
  once: true,
  actors: [VES(6, 10), BRAMBLE(8, 10)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 7, y: 8 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 6, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 9 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', text: "Warden Mabb has her eye to the telescope, and it's pointing across the valley at the long hill. She doesn't turn round." },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'walk', who: 'bramble', to: { x: 9, y: 7 }, pace: 14 },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "She takes her glasses off. She wipes them on her shawl, slowly, and puts them in her pocket, and puts her eye back to the glass." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 9 }, pace: 14 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{grin}(She's looking at our horse.)" },
    { do: 'act', who: 'ves', act: 'nod' },
  ],
};

// THE SCARP (dn_east_scarp; made optional 27 Nov 2026, draft): Z on the small boot prints right at the edge
// (25,7). The edge of the downs, and the red country below. Bramble puts his foot in one of the prints (it's
// his size exactly), then looks over the edge beside it and decides to stand somewhere else. Walks keep to
// x 21-25, rows 6-9 (the hare and the gustling are by the path down, x 3-9).
export const THE_SCARP = {
  id: 'the_scarp',
  room: 'dn_east_scarp',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" prints go (`until`).
  sees: ['the_scarp'],
  actors: [VES(23, 6), BRAMBLE(24, 9)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 24, y: 7 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 23, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 24, y: 9 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 29, y: 9 }, ease: 'both' },
    { do: 'say', text: "The downs end in a white edge of chalk, and then nothing, a long way down. And below, close now: the red country. Black ground laid out like a map, seamed with lines of glow, the smoke going straight up." },
    { do: 'say', who: 'bramble', text: "{scared}...It's all RED down there." },
    { do: 'say', who: 'ves', text: "{bored}That's where the glow was coming from. It was always going to be red." },
    { do: 'camera', ease: 'both' },
    { do: 'say', text: "Right at the edge, in the drift, two small boot prints. Sharp. The wind hasn't touched them." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'walk', who: 'bramble', to: { x: 25, y: 8 }, pace: 40 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'walk', who: 'bramble', to: { x: 25, y: 7 }, pace: 24, ease: 'settle' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'say', who: 'bramble', text: "{glee}Look! They're exactly my size!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}Boots that small. Out here. I wonder whose." },
    // And then he looks down, past his own toes.
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'wait', seconds: 0.8 },
    { do: 'emote', who: 'bramble', emote: 'sweat' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'walk', who: 'bramble', to: { x: 24, y: 8 }, ease: 'back', pace: 30 },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 8 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: "{scared}...I'm going to stand over here now. For a bit." },
    { do: 'say', who: 'ves', text: "{laughing}Good idea." },
  ],
};

// NETTLE'S ERRAND (wt_cloches, the band right across the garden at row 2, just in from the gate): the
// Watch's watering can, and the dew pond. (Animated 27 Nov 2026, draft: they come down the path to her, and
// Bramble goes for the can.) Walks keep to the path and beside it, x 11-13, rows 2-5.
export const NETTLES_ERRAND = {
  id: 'nettles_errand',
  room: 'wt_cloches',
  once: true,
  actors: [VES(11, 2), BRAMBLE(13, 2)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 12, y: 5 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 11, y: 4 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 4 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', text: "A small barn owl in a scarf much too big for her looks up from the glass bells, and looks you up and down, and then up again." },
    { do: 'say', text: "\"Are you going past the dew pond? Dad says the cloches want dew-pond water. Proper water, not out of the butt.\"" },
    { do: 'say', text: "She holds up a watering can nearly as big as she is. \"It's too big for me. It says so. On the side.\"" },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 5 }, pace: 60 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'clink' },
    { do: 'say', who: 'bramble', text: "{glee}I'll do it! I'm brilliant at carrying!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}He is. He carries on, mostly." },
  ],
};

// NETTLE'S ERRAND, DONE (wt_cloches, the same band at row 2, carrying the dew-pond water). (Animated 27 Nov
// 2026, draft: Bramble carries the can down to her, and she hands back the greens.)
export const NETTLES_ERRAND_DONE = {
  id: 'nettles_errand_done',
  room: 'wt_cloches',
  once: true,
  actors: [VES(11, 2), BRAMBLE(13, 2)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 12, y: 5 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 11, y: 4 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 5 }, pace: 34 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'splash' },
    { do: 'take', item: 'dew_pond_water' },
    { do: 'say', text: "Nettle takes the can in both wings and goes along the rows with it, lifting each glass bell and giving each green thing under it exactly the same amount." },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "\"Gran says you've to have these. They're from under the glass. Don't eat them all at once, they're the only ones.\"" },
    { do: 'give', item: 'cloche_greens' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{awed}They're GREEN. Ves. I'm holding green." },
    { do: 'say', who: 'ves', text: "{smile}Don't wave them about. You'll frighten them." },
  ],
};

// THE WHITE PAST THE HILL (draft, 5 Dec 2026): Patrick wants Ferris on Beacon Hill to play for sure, so the beacon is
// now part of the way on. The way east off the top (to the Whiteout) is full of the white: step into it before the
// beacon's lit and you come straight back out. Once it's lit the Watch answers, and that far light is what you walk at
// in the Whiteout (into_the_whiteout: "There's a light. Walk at it."). The band is at x 33, rows 3-5, the whole of the
// way off the top. Nobody says to light the beacon: the narration shows it standing cold behind you. The first time
// is the full scene; after that only a line (the_white_again). Neither once the beacon's lit (Ferris's scene), nor on
// a save already through the Whiteout. Walks keep to the top, x 29-33, rows 3-5 (the gustling is down on row 18).
export const THE_WHITE_PAST_THE_HILL = {
  id: 'the_white_past_the_hill',
  room: 'dn_beacon_hill',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 31, y: 3, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 31, y: 5, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'say', text: "Past the top of the hill the white comes up out of the next valley like a wall. One step into it and the ground's gone. Then your own feet." },
    { do: 'act', who: 'ves', act: 'startle' },
    { do: 'say', who: 'ves', text: "{scared}Back. Back out of it." },
    { do: 'walk', who: 'ves', to: { x: 29, y: 3 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 29, y: 5 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 31, y: 4 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: "{worried}How does anybody get across THAT?" },
    { do: 'say', who: 'ves', text: "{thinking}...Not by walking at nothing. You'd want something to walk at." },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'camera', to: { x: 17, y: 3 }, ease: 'both' },
    { do: 'say', text: "Behind you, on the top of the hill, the beacon stands in its iron cage, cold, packed with old furze." },
    { do: 'camera', ease: 'both' },
  ],
};

export const THE_WHITE_AGAIN = {
  id: 'the_white_again',
  room: 'dn_beacon_hill',
  once: false,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 31, y: 3, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 31, y: 5, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'say', text: "The white is still there, thick as wool. A step into it, and you come back out." },
    { do: 'walk', who: 'ves', to: { x: 29, y: 3 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 29, y: 5 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 31, y: 4 }, pace: 40 },
  ],
};
