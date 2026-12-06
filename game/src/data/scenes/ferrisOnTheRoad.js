// FERRIS ON THE ROAD (draft, 29 November 2026). Patrick: "he needs to be prominent so that a casual won't
// forget". Two more short appearances in the long stretch where he was missing (between the Downs and the
// wind bridge), so by the time he throws the ember he's someone you know. Both comic, both with a small
// crack in them (the Seventh, on his own), leading to "Nobody comes for the Seventh" on the wind bridge.
// Bramble says who he is out loud the first time (the fox off the barrel in Hearth), and Ves says his name.
// The hero never speaks.

// 1. FERRIS AT THE LINE (el_ash_line): straight after `into_the_embers`, crossing the band at x 16. He's on
// the far side of the hot ground, has been there "since breakfast", has named the tree after himself, shows
// how a REAL hero crosses fire, and burns his feet (the hot ground, taught by somebody getting it wrong).
// Walks keep to rows 8-10; the cinder adder is at x 26-32, row 15.
export const FERRIS_AT_THE_LINE = {
  id: 'ferris_at_the_line',
  room: 'el_ash_line',
  once: true,

  actors: [
    { id: 'tatter', look: 'anim:hd_tatter_strut_left', x: 35, y: 9, portrait: 'tatter', animation: 'hd_tatter_strut_left', speed: 0.12, hidden: true },
    { id: 'ves', look: 'prop:vesper_stand', x: 15, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 15, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 17, y: 9 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 16, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 10 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'tatter', text: "{shout}AH-HA! LATE, I see!" },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'music', song: 'ferris' },
    { do: 'appear', who: 'tatter', instant: true },
    { do: 'walk', who: 'tatter', to: { x: 25, y: 9 }, pace: 62, keep: true },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_flourish', speed: 0.11, once: true, seconds: 0.95 },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', text: "On the far side of the glowing band, a small fox in six coats strikes a pose, his sword held high." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{surprised}It's the fox! The one off the rain barrel in Hearth!" },
    { do: 'face', who: 'ves', at: 'tatter' },
    { do: 'say', who: 'ves', text: "{bored}Ferris." },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_talk', speed: 0.22 },
    { do: 'say', who: 'tatter', text: "{proud}FERRIS. The Seventh Hero. Seventh of seven. I've been here since BREAKFAST. I've named the tree." },
    { do: 'say', who: 'ves', text: "{bored}What did you call it?" },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', who: 'tatter', text: "{proud}Ferris's Tree." },
    { do: 'wait', seconds: 0.5 },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_talk', speed: 0.22 },
    { do: 'say', who: 'tatter', text: "{proud}Now. Watch closely, small persons, how a REAL hero crosses fire." },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_strut_left', speed: 0.13 },
    { do: 'walk', who: 'tatter', to: { x: 23, y: 9 }, pace: 40, keep: true },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'wait', seconds: 0.7 },
    { do: 'sound', name: 'burnTick' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'burnCatch' },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'say', who: 'tatter', text: "{shout}OW. OW OW OW OW." },
    { do: 'toss', who: 'tatter', to: { x: 26, y: 9 }, height: 12, bounces: 0, airtime: 0.35 },
    { do: 'sound', name: 'land' },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'say', who: 'tatter', text: "{flustered}...That was the warm-up. A hero TESTS the ground first. Everybody knows that." },
    { do: 'say', who: 'bramble', text: "{grin}Your tail's smoking." },
    { do: 'act', who: 'tatter', act: 'fidget' },
    { do: 'say', who: 'tatter', text: "{flustered}It is NOT." },
    { do: 'wait', seconds: 0.4 },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_talk', speed: 0.22 },
    { do: 'say', who: 'tatter', text: "{proud}Race you to the dragon! Not that it's a race. It IS a race. I'm winning it!" },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_strut', speed: 0.1 },
    { do: 'walk', who: 'tatter', to: { x: 35, y: 9 }, pace: 80, keep: true },
    { do: 'leave', who: 'tatter', instant: true },
    { do: 'say', text: "He trots off east along the road, waving his sword at nothing, until the haze has him." },
    { do: 'music', song: 'ash' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{worried}...Is he going to get eaten?" },
    { do: 'say', who: 'ves', text: "{bored}Not if he keeps hopping like that." },
  ],
};

// 2. FERRIS SITS FOR HIS STATUE (ss_kiln_terrace): crossing the band at x 5 the first time. He's standing on an
// upturned pot by the wheel, holding a pose while the wheel potter makes him in clay: a set of seven little
// heroes, six with no faces. Nobody remembers their faces; his has one. Then he's off ahead of you again.
// He stands at (17, 9), clear of the wheel (20, 9) and its potter (19, 8); he leaves along row 11 to the east door.
export const FERRIS_SITS_FOR_HIS_STATUE = {
  id: 'ferris_sits_for_his_statue',
  room: 'ss_kiln_terrace',
  once: true,

  actors: [
    { id: 'tatter', look: 'anim:hd_tatter_proud', x: 17, y: 9, portrait: 'tatter', plays: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { id: 'ves', look: 'prop:vesper_stand', x: 6, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 6, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 13, y: 9 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 12, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 10 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: "By the potter's wheel, standing very still on an upturned pot with his chin up and his sword held high, is a small fox in six coats." },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{surprised}FERRIS!" },
    { do: 'music', song: 'ferris' },
    { do: 'say', who: 'tatter', text: "{shout}Don't LOOK at me! I'm being SCULPTED!" },
    { do: 'say', text: "On the wheel the potter is shaping a little clay fox: chin up, sword high. Beside it on the board stand six more little figures, the same size. They have no faces." },
    { do: 'face', who: 'ves', at: 'tatter' },
    { do: 'say', who: 'ves', text: "{thoughtful}Who are the others?" },
    { do: 'say', who: 'tatter', text: "{proud}The Seven Heroes, of course. A set. The six, and then me. Every hero needs a statue, and I'm having the WHOLE set done, so mine's got company." },
    { do: 'say', who: 'bramble', text: "{thinking}Why haven't they got faces?" },
    { do: 'wait', seconds: 0.8 },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'say', who: 'tatter', text: "{flustered}...Nobody remembers their faces. She asked. I said \"heroic\". She says that isn't a face." },
    { do: 'say', text: "Without looking up from the wheel, the potter says, \"It isn't.\"" },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', who: 'tatter', text: "{proud}MINE has a face. Mine has an EXCELLENT face. Now hush. I have to hold still till it's dry. Heroes are very patient." },
    { do: 'wait', seconds: 1 },
    { do: 'say', text: "He holds the pose. One of his legs has started to shake." },
    { do: 'say', who: 'ves', text: "{bored}We'll see you at the dragon, then." },
    { do: 'act', who: 'tatter', act: 'startle' },
    { do: 'say', who: 'tatter', text: "{shout}You'll see me AHEAD of you at the dragon! ...Keep my statue SAFE! I'll pay on the way back!" },
    { do: 'toss', who: 'tatter', to: { x: 18, y: 11 }, height: 10, bounces: 0, airtime: 0.35 },
    { do: 'sound', name: 'land' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_strut', speed: 0.1 },
    { do: 'walk', who: 'tatter', to: { x: 31, y: 11 }, pace: 85, keep: true },
    { do: 'leave', who: 'tatter', instant: true },
    { do: 'music', song: 'hearth' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "The potter sighs, and turns the little clay fox round so it faces the six with no faces, and goes on working." },
    { do: 'say', who: 'bramble', text: "{worried}...Is he going to come back and pay?" },
    { do: 'say', who: 'ves', text: "{thoughtful}...I don't think he thinks that far ahead." },
  ],
};
