// CHAPTER 6, SMALL MOMENTS (draft, 30 Nov 2026). Eight short beats that play on their own, once, where they fit:
// four between Ves and Bramble on the far side of the harder puzzles (they react to what just happened; nobody
// ever says how a puzzle is done), and four of Ferris, to keep him in sight through the long middle of the
// chapter (the Kilnworks on): once close up, once only a voice, once across a room, once a speck far below.
// Nothing here is needed to get on, nobody learns anything new, and every one is over in half a minute.
// Each starts on a line across the way (a band), never one tile. Everybody moves. Narration has no portrait.
// The hero never speaks. Walks are kept clear of every monster's patrol (each scene says where).

const VES = (x, y) => ({ id: 'ves', look: 'prop:vesper_stand', x, y, portrait: 'vesper', plays: 'vesper' });
const BRAMBLE = (x, y) => ({ id: 'bramble', look: 'prop:bramble_stand', x, y, portrait: 'bramble', plays: 'bramble' });

// --- Ves and Bramble ---

// 1. LEGS ON THE BRIDGE (rv_ford_meadows, the band at x 3 as you come off the viaduct; not once Cinderford's
// been reached). Solid ground after the cross-wind. Bramble sits down in the road. And along the edge of it,
// Ferris's small boots, not a wobble in them. Walks keep to x 5-8, rows 8-10; the otter is at x 29-36.
export const LEGS_ON_THE_BRIDGE = {
  id: 'legs_on_the_bridge',
  room: 'rv_ford_meadows',
  once: true,
  actors: [VES(2, 8), BRAMBLE(2, 10)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 6, y: 9 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 5, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 5, y: 10 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'say', text: "Solid ground. Flat and grey, and not one bit of it is trying to throw you in a river." },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'thud' },
    { do: 'say', who: 'bramble', text: "{sheepish}My legs are still on the bridge." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}Leave them. We'll pick them up on the way back." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: "{scared}We're going BACK that way?" },
    { do: 'wait', seconds: 0.3 },
    { do: 'say', text: "Along the edge of the old road, a line of small boot prints goes on east.\n\nWhoever made them didn't stop to hold on to anything." },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 10 }, pace: 50 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{surprised}He just WALKED it!" },
    { do: 'say', who: 'ves', text: "{sly}There's less of him. The wind couldn't find him." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}I'm littler than he is. It found ME." },
    { do: 'say', who: 'ves', text: "{smile}You were shouting. It knew where to look." },
  ],
};

// 2. THE PAWL DROPS (fd_water_gate, the band at x 16 just inside the gate, the first time through; not once the
// town's been seen). The winch never held it; now something in the wall does. Nobody quite believes it.
// Walks keep to the road, x 17-21, rows 9-10. No monsters here.
export const THE_PAWL_DROPS = {
  id: 'the_pawl_drops',
  room: 'fd_water_gate',
  once: true,
  actors: [VES(14, 9), BRAMBLE(14, 10)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 19, y: 9 }, pace: 60, wait: false },
    { do: 'walk', who: 'ves', to: { x: 18, y: 10 }, pace: 60, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 9 }, pace: 60 },
    { do: 'sound', name: 'thunk' },
    { do: 'quake', amount: 2, seconds: 0.25 },
    { do: 'act', who: 'ves', act: 'startle', wait: false },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', text: "Something heavy drops into place inside the wall.\n\nUp in the arch the portcullis rocks on its chains, teeth down, and stays where it is." },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: "{scared}Is it coming down? Tell me when it's come down." },
    { do: 'say', who: 'ves', text: "{bored}It isn't. Something's caught it." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'say', who: 'bramble', text: "{worried}Caught it with WHAT?" },
    { do: 'say', who: 'ves', text: "{sly}A hundred years of rust, I should think. Don't slam anything." },
    { do: 'wait', seconds: 0.3 },
    // He goes the next bit on his toes.
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'walk', who: 'bramble', to: { x: 21, y: 10 }, via: [{ x: 17, y: 10 }], pace: 16 },
    { do: 'say', text: "Bramble goes on up the street on the tips of his toes, holding his breath." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{laughing}...It can't hear you, Bramble." },
  ],
};

// 3. ASH THAT'S LYING DOWN (dn_hill_fort, the band across the track at row 4, out through the north gates; not
// once Beacon Hill's been lit). The drift runs go on rolling down the ditches behind. Bramble isn't scared of
// ash any more; then the wind has a word. Walks keep to the track, x 17-18, rows 1-4 (the gustling and the
// hare are far south, row 17).
export const ASH_LYING_DOWN = {
  id: 'ash_lying_down',
  room: 'dn_hill_fort',
  once: true,
  actors: [VES(18, 5), BRAMBLE(17, 5)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 17, y: 2 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 18, y: 3 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 4 } },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'sound', name: 'whoosh' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: "Behind you another wall of drift goes rolling down the ditch, finds nobody in it, and lies down." },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: "{determined}I'm not scared of ash any more." },
    { do: 'gust', strength: 0.7, seconds: 1.2 },
    { do: 'sound', name: 'whoosh' },
    { do: 'act', who: 'bramble', act: 'startle' },
    // Round behind Ves, quick.
    { do: 'walk', who: 'bramble', to: { x: 18, y: 2 }, via: [{ x: 17, y: 3 }, { x: 17, y: 2 }], pace: 90 },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', who: 'bramble', text: "{sheepish}...I'm not scared of ash that's lying down." },
    { do: 'say', who: 'ves', text: "{smile}That's most of it. Well done." },
  ],
};

// 4. OUT OF PUFF (el_bellows, the band across the top of the gully at row 2; not once Pim's hollow's been
// reached). Ves has gusted down a whole gully of vents. She's resting her umbrella, not herself. Bramble
// offers to do the next one. Walks keep to x 11-13, rows 2-3 (the adder is on row 6, the peatstack on row 8).
export const OUT_OF_PUFF = {
  id: 'out_of_puff',
  room: 'el_bellows',
  once: true,
  actors: [VES(11, 4), BRAMBLE(12, 4)],
  steps: [
    { do: 'walk', who: 'player', to: { x: 13, y: 2 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 11, y: 3 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 3 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', text: "Ves plants her umbrella in the clinker and leans on it, just for a moment, as if she'd stopped to look at the view." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{worried}Are you out of wind?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}I don't run out. I'm resting it." },
    { do: 'say', who: 'bramble', text: "{determined}I'll do the next one. Watch." },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'flutter' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: "He fills himself up to the ears and blows. Somewhere near his boots, one flake of ash thinks about moving." },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{laughing}Terrifying. I felt the whole hill go." },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{grin}That was only a LITTLE one." },
  ],
};

// --- Ferris ---

// 5. FERRIS TRIES A HELM (kw_drying_sheds, the band at x 4 as you come into the lane). He's at a rack in the north
// shed, choosing a pot to wear. It goes on a long way. He puts it back where it was, the right way round: it's
// somebody's. Then off east, ahead of you. He stands at (9,7) and leaves along row 11, three rows off the
// brickbat's (x 26-32, row 8). The party keeps to x 5-6, rows 8-10.
export const FERRIS_TRIES_A_HELM = {
  id: 'ferris_tries_a_helm',
  room: 'kw_drying_sheds',
  once: true,
  actors: [
    { id: 'tatter', look: 'anim:hd_tatter', x: 9, y: 7, portrait: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { id: 'pot', look: 'prop:kw_pot_loose', x: 9, y: 7, hidden: true },
    VES(2, 9), BRAMBLE(2, 10),
  ],
  steps: [
    { do: 'walk', who: 'player', to: { x: 6, y: 9 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 5, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 5, y: 10 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "In the first shed, somebody small in six coats is picking up pots and putting them down again." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: "{grin}It's Ferris. What's he DOING?" },
    { do: 'say', who: 'ves', text: "{bored}Shopping." },
    { do: 'music', song: 'ferris' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_talk', speed: 0.22 },
    { do: 'say', who: 'tatter', text: "{proud}Too plain. ...Too plain. ...Too much handle.\n\n{proud}AH. Now THIS has the look of a helm. A hero wants a HELM." },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'hold', who: 'tatter', what: 'pot', offset: { x: 0, y: -17 } },
    { do: 'appear', who: 'pot', instant: true },
    { do: 'sound', name: 'thunk' },
    { do: 'act', who: 'tatter', act: 'land' },
    { do: 'say', text: "He puts it on. It goes down past his ears, past his nose, and stops at his shoulders." },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', who: 'tatter', text: "{shout}WHO PUT OUT THE SUN?" },
    // Round and round, sword out at the dark.
    { do: 'face', who: 'tatter', dir: 'left' },
    { do: 'act', who: 'tatter', act: 'lunge' },
    { do: 'face', who: 'tatter', dir: 'right' },
    { do: 'act', who: 'tatter', act: 'lunge' },
    { do: 'say', who: 'tatter', text: "{shout}Show yourself, DARKNESS! I am not afraid of you! Much!" },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}It's on your HEAD!" },
    { do: 'act', who: 'tatter', act: 'startle' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', who: 'tatter', text: "{flustered}...I know that. I was testing it. For fit." },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'sound', name: 'squeak' },
    { do: 'hold', who: 'tatter' },
    { do: 'leave', who: 'pot', instant: true },
    { do: 'face', who: 'tatter', dir: 'up' },
    { do: 'music', song: 'ferris', section: 'heart' },
    { do: 'say', text: "He gets it off with a pop.\n\nThen he sets it back on the rack where it was, handle turned the same way as all the others." },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', who: 'tatter', text: "{sad}...It's somebody's. You can tell." },
    { do: 'face', who: 'tatter', dir: 'left' },
    { do: 'music', song: 'ferris' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', who: 'tatter', text: "{proud}Too SMALL, anyway! A hero's head is larger than most. ONWARD!" },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_strut', speed: 0.1 },
    { do: 'walk', who: 'tatter', to: { x: 35, y: 10 }, via: [{ x: 9, y: 11 }, { x: 34, y: 11 }], pace: 90, keep: true },
    { do: 'leave', who: 'tatter', instant: true },
    { do: 'music', song: 'kilnworks' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}He put it back." },
    { do: 'say', who: 'ves', text: "{sly}He did. Don't tell him you saw." },
  ],
};

// 6. A VOICE DOWN THE SHAFT (fp_deep_shaft, the band at x 13 across the top ledge, under the coin of daylight;
// not once you've met him at the ash line). Only his voice, from far above, and a pebble. He never comes
// down. Bramble goes under the hole (12,4), Ves to (14,5); you stay put. The knapper is two ledges down (row 12).
export const A_VOICE_DOWN_THE_SHAFT = {
  id: 'a_voice_down_the_shaft',
  room: 'fp_deep_shaft',
  once: true,
  actors: [
    { id: 'tatter', look: 'anim:hd_tatter', x: 11, y: 1, portrait: 'tatter', hidden: true },
    { id: 'pebble', look: 'prop:fp_pebble', x: 12, y: 2, hidden: true },
    VES(11, 6), BRAMBLE(10, 6),
  ],
  steps: [
    { do: 'walk', who: 'ves', to: { x: 14, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 6 } },
    { do: 'appear', who: 'pebble', instant: true },
    { do: 'toss', who: 'pebble', to: { x: 11, y: 4 }, height: 6, bounces: 2, airtime: 0.45 },
    { do: 'sound', name: 'clack' },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'emote', who: 'bramble', emote: '?', wait: false },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'camera', to: { x: 12, y: 3 }, ease: 'both' },
    { do: 'say', text: "A pebble comes down out of the dark and skips across the ledge.\n\nFar up, the coin of daylight has a bite out of it. Somebody is leaning over the edge." },
    { do: 'say', who: 'tatter', text: "{shout}HELLO, THE DARK! Is there a DRAGON down there?", shake: true },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 4 }, pace: 70 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}FERRIS! It's US! There's no dragon! It's all FLINTS!" },
    { do: 'wait', seconds: 0.9 },
    { do: 'say', who: 'tatter', text: "{proud}...Then it's BENEATH me! Which it IS! ONWARD!" },
    { do: 'sound', name: 'crumble' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', text: "The bite goes out of the daylight. A last trickle of chalk comes down the shaft, most of it onto Bramble." },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{worried}How's he going to get down?" },
    { do: 'say', who: 'ves', text: "{bored}Loudly." },
    { do: 'leave', who: 'pebble' },
    { do: 'camera', ease: 'both' },
  ],
};

// 7. SMOKING AGAIN (sr_slag_falls, the band at x 2 as you come in off the scale ride; not once the old smelter's
// been reached). Away at the east end of the ledge, past the last curtain, he comes hopping out with his coats
// over his head, steaming. Nobody says how he did it: he says "boldly". Then he's off ahead of you. He keeps to
// x 24-33, row 8; the party to x 3-4. Nobody to fight on the ledge.
export const SMOKING_AGAIN = {
  id: 'smoking_again',
  room: 'sr_slag_falls',
  once: true,
  actors: [
    { id: 'tatter', look: 'anim:hd_tatter_walk', x: 24, y: 8, portrait: 'tatter', animation: 'hd_tatter_walk', speed: 0.1, hidden: true },
    VES(1, 9), BRAMBLE(1, 8),
  ],
  steps: [
    { do: 'walk', who: 'player', to: { x: 4, y: 8 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 3, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 9 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'tatter', text: "{shout}OW! Ow. HOT! ...Ow." },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'camera', to: { x: 26, y: 8 }, ease: 'both' },
    { do: 'music', song: 'ferris' },
    { do: 'appear', who: 'tatter', instant: true },
    { do: 'sound', name: 'burnTick' },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'walk', who: 'tatter', to: { x: 26, y: 8 }, pace: 70, keep: true },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'say', text: "Past the last curtain a small fox comes hopping, six coats pulled over his head, every one steaming." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}FERRIS! How did you get THROUGH?" },
    { do: 'face', who: 'tatter', dir: 'left' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', who: 'tatter', text: "{proud}BOLDLY!" },
    { do: 'say', who: 'ves', text: "{bored}His tail's on fire again." },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'act', who: 'tatter', act: 'look' },
    { do: 'act', who: 'tatter', act: 'startle' },
    { do: 'say', who: 'tatter', text: "{flustered}It is NOT! ...It's a SMALL fire!" },
    { do: 'sound', name: 'burnTick' },
    { do: 'act', who: 'tatter', act: 'hop' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_strut', speed: 0.09 },
    { do: 'walk', who: 'tatter', to: { x: 33, y: 8 }, pace: 95, keep: true },
    { do: 'leave', who: 'tatter', instant: true },
    { do: 'music', song: 'ash' },
    { do: 'camera', ease: 'both' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{worried}Is it safe, then?" },
    { do: 'say', who: 'ves', text: "{sly}You heard him. Did that sound safe?" },
  ],
};

// 8. FAR BELOW (bh_bellows_pass, the band at x 3 as you come into the pass). The first sight of the wind bridge,
// small as a toy at the bottom of the view, and at its far gate a rust-red speck, jumping at it, then sitting
// down against it: he's there first, and it's shut. (On the bridge he says he's been sitting there for hours.)
// Too far to talk to. No music of his: just the hills. The party keeps to x 5-6, rows 4-6 (the puffscale is at
// x 20-28).
export const FAR_BELOW = {
  id: 'far_below',
  room: 'bh_bellows_pass',
  once: true,
  actors: [
    { id: 'speck', look: 'prop:bh_far_fox', x: 17.2, y: 19.3, hidden: true },
    { id: 'tatter', look: 'anim:hd_tatter', x: 30, y: 21, portrait: 'tatter', hidden: true },
    VES(1, 5), BRAMBLE(1, 6),
  ],
  steps: [
    { do: 'walk', who: 'player', to: { x: 6, y: 5 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 5, y: 4 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 5, y: 6 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'appear', who: 'speck', instant: true },
    // The bridge is at the very bottom of the view: the words go at the top while you look at it.
    { do: 'textbox', top: true },
    { do: 'camera', to: { x: 15, y: 18 }, ease: 'both' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: "The road winds away down the hill, and at the bottom of everything, small as a toy, a bridge goes out across the red." },
    { do: 'act', who: 'speck', act: 'hop' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: "{surprised}There's somebody ON it! At the far end. Look, it's jumping." },
    { do: 'act', who: 'speck', act: 'hop' },
    { do: 'wait', seconds: 0.3 },
    { do: 'act', who: 'speck', act: 'hop' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "A rust-red speck, at the gate on the far side. It jumps at the gate. It jumps at it again.\n\nThen it sits down with its back against it." },
    { do: 'say', who: 'ves', text: "{bored}I can't see who that is from here." },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', who: 'tatter', text: "{shout}...open... OPEN, I say..." },
    { do: 'say', who: 'ves', text: "{sly}...I can hear who it is." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{determined}He got there first." },
    { do: 'camera', ease: 'both' },
    { do: 'textbox', top: false },
    { do: 'say', who: 'ves', text: "{smile}He got to a shut gate first. Come on." },
  ],
};
