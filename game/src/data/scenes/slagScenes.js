// THE SLAG RIVERS AND SLAGSIDE (draft, 24 November 2026): the scenes of chapter 6's areas 11 and 11a, one file.
// (27 November 2026) Fewer forced scenes: most of these are now OPTIONAL, played by pressing Z on the thing they're
// about (a post, a stump, a sign, an elder), each with something that happens in it. Still forced: the first sight
// of the slag (the_red_rivers), the chalk arrows (the_chalk_arrows), Shellback (the_shellback) and the village
// (slagside_hello), all on the way in. The glaze game is Z on the glaze table, as often as you like.
// Ves and Bramble walk in from where they were following you; walks keep clear of each room's monsters.
// A prop-played scene marks itself seen (`sees`), so its prop can go. The hero never speaks.
// Shellback's fight starts in `the_shellback`; its ends are shellbackSpared.js / shellbackBeaten.js.
// Every line here is a draft. Notes: notes/docs/ch6-slag-build-2026-11-24.md.

const PAIR = (vx, vy, bx, by) => [
  { id: 'ves', look: 'prop:vesper_stand', x: vx, y: vy, portrait: 'vesper', plays: 'vesper' },
  { id: 'bramble', look: 'prop:bramble_stand', x: bx, y: by, portrait: 'bramble', plays: 'bramble' },
];

// THE RED STEPS: the first sight of the slag rivers, as you come out of Pim's hollow (forced, the trigger across
// the way in at x 3). Walks keep to x 3-6, rows 3-4 (the adder patrols x 14-22, row 10).
export const THE_RED_RIVERS = {
  id: 'the_red_rivers',
  room: 'sr_red_steps',
  once: true,
  actors: PAIR(2, 4, 1, 4),
  steps: [
    { do: 'walk', who: 'player', to: { x: 5, y: 4 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 4, y: 3 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 3 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'camera', to: { x: 17, y: 13 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'Below the black terraces the ground stops being ground. A river runs across the bottom of the land, slow as cold honey, glowing.' },
    { do: 'say', text: 'It isn\'t fire and it isn\'t water. On top it crusts over grey in plates, and the plates drift and crack, and every crack is orange.' },
    { do: 'camera' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{surprised}The river\'s ON.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}Rivers aren\'t on. They\'re just there.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'say', who: 'bramble', text: '{thinking}That one\'s on.' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{smile}...Fine. That one\'s on.' },
  ],
};

// THE CRUST FLOES (optional: Z on the ferry post at 8,7). Bramble tests the edge of the slag with a finger.
// Walks keep to x 6-8, rows 8-9 (the toads are at row 4 and x 30-35; draft, 30 Nov 2026).
export const THE_CRUST_FLOES = {
  id: 'the_crust_floes',
  room: 'sr_crust_floes',
  once: true,
  sees: ['the_crust_floes'],
  actors: PAIR(2, 9, 2, 8),
  steps: [
    { do: 'walk', who: 'player', to: { x: 7, y: 9 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 6, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 8 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: 'Grey rafts of crust go back and forth on the slag, from the bank to the rock in the middle and from the rock to the far bank, slow, like ferries with nobody aboard.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}The ground\'s FLOATING. Can we go on it?' },
    { do: 'say', who: 'ves', text: '{thinking}It\'ll be hot. Look at the edges.' },
    // He looks at the edges. With his finger.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'flare' },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 9 }, ease: 'out', arc: 6, pace: 60 },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'say', who: 'bramble', text: '{scared}HOT! The edge is HOT!', shake: true },
    { do: 'say', text: 'Where a floe has been sitting against the bank, the grey is going orange at the rim.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{determined}So. On, across, off. No standing about admiring it.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{sheepish}I wasn\'t admiring it. I was touching it.' },
  ],
};

// THE COOLING GAP (optional: Z on the burnt footbridge's stump at 13,7, on the middle bank). Bramble tries to blow it
// out. Walks keep to x 11-13, rows 8-9 (the slagheaps are at row 12).
export const THE_COOLING_GAP = {
  id: 'the_cooling_gap',
  room: 'sr_cooling_gap',
  once: true,
  sees: ['the_cooling_gap'],
  actors: PAIR(10, 9, 10, 8),
  steps: [
    { do: 'walk', who: 'player', to: { x: 12, y: 9 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 11, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 8 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'Three channels of slag cut across the way, each too wide to jump. A footbridge crossed the middle one once. Its two stumps are still burning, very slowly.' },
    { do: 'say', who: 'bramble', text: '{determined}I\'ll put it out.' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'sound', name: 'whoosh' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    // It takes the breath gladly.
    { do: 'sound', name: 'flare' },
    { do: 'quake', amount: 0.5, seconds: 0.25 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 9 }, ease: 'out', arc: 6, pace: 60 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'say', text: 'The stump takes the breath gladly and flares up in his face.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}It\'s been burning for a hundred years, Bramble. It\'s not going to stop for you.' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'bramble', text: '{worried}...No floats. No bridge.' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: '{thinking}And I\'m not walking round. There isn\'t a round.' },
  ],
};

// THE SCALE RIDE (optional: Z on the iron post at the head of the run, 3,2). Bramble tries to untie the "boat".
// No monster near (the toad is at the foot of the run).
export const THE_SCALE_RIDE = {
  id: 'the_scale_ride',
  room: 'sr_scale_ride',
  once: true,
  sees: ['the_scale_ride'],
  actors: PAIR(1, 4, 1, 5),
  steps: [
    { do: 'walk', who: 'player', to: { x: 2, y: 4 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 1, y: 3 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 3, y: 3 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: 'At the head of a long run of slag, drawn up against the bank like a boat, lies a scale. A black one, bigger than a door, its edges curled up.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}A BOAT.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}It\'s a scale.' },
    { do: 'say', who: 'bramble', text: '{grin}A scale BOAT. I\'ll untie it.' },
    // He hauls on the chain at the post. The chain goes down into the slag and stays there.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'sound', name: 'clink' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'clink' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'walk', who: 'bramble', to: { x: 3, y: 4 }, ease: 'out', arc: 4, pace: 50 },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'say', text: 'The chain doesn\'t move. It goes down into the slag and stays there. Bramble sits down, rather suddenly.' },
    { do: 'say', who: 'ves', text: '{sly}That\'s not holding the boat. That\'s holding the bottom.' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: '{thinking}...It does float, though.' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'ves', text: '{smile}...It does float.' },
  ],
};

// THE OLD SMELTER: the youngest of the six came through here. Her arrows, at a child's height (forced, the
// trigger across the way in at x 4). Walks keep to x 4-6, rows 11-13 (the slagheap is at x 25-29, row 3).
export const THE_CHALK_ARROWS = {
  id: 'the_chalk_arrows',
  room: 'sr_old_smelter',
  once: true,
  actors: PAIR(3, 11, 3, 12),
  steps: [
    { do: 'walk', who: 'player', to: { x: 6, y: 11 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 6, y: 13 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: 'On a low stone at the side of the road, down at the height of your knee, somebody has drawn an arrow in chalk. It points east.' },
    { do: 'say', who: 'bramble', text: '{surprised}Ves. Somebody little did that.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'camera', to: { x: 18, y: 12 } },
    { do: 'say', text: 'Further on there\'s another. And another. Words on one, in big uneven letters: THIS WAY.' },
    { do: 'camera' },
    { do: 'face', who: 'ves', dir: 'right' },
    // (draft, 3 Dec 2026) Says who "her" is: the child whose camp was the last fire, the smallest of the six.
    { do: 'say', who: 'ves', text: '{thinking}Same chalk as the drawing at the last fire. The little girl with the list. "To go anyway."' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}She went on east. On her own.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: '{smile}Not on her own. She had arrows.' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'nod' },
  ],
};

// THE FLOE MAZE (optional: Z on the broken boom's post at 5,7). Bramble sights along the line and follows it, nearly
// into the slag. Walks keep to x 3-7, rows 8-9 (the toads are at row 4 and row 12).
export const THE_FLOE_MAZE = {
  id: 'the_floe_maze',
  room: 'sr_floe_maze',
  once: true,
  sees: ['the_floe_maze'],
  actors: PAIR(2, 9, 1, 8),
  steps: [
    { do: 'walk', who: 'player', to: { x: 4, y: 9 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 3, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 5, y: 8 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: 'A round pool of slag, and floes going about on it every which way. An iron boom used to cross the middle. Both its posts still stand, one on each bank, in a line. The boom\'s gone.' },
    { do: 'say', who: 'bramble', text: '{thinking}There\'s no float that goes all the way across.' },
    { do: 'say', who: 'ves', text: '{bored}There never is.' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: 'Bramble crouches by the post, shuts one eye, and sights along the snapped end of the boom: across the pool, to the other post.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'say', who: 'bramble', text: '{surprised}It went dead straight. Right across.' },
    // So he follows it. Straight. Right up to the slag.
    // (29 Nov 2026: the pool's near shore is the jetty now, x 7.)
    { do: 'walk', who: 'bramble', to: { x: 7, y: 8 }, pace: 44 },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 8 }, ease: 'out', arc: 5, pace: 50 },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{sheepish}...Straight up to there, anyway.' },
    { do: 'act', who: 'ves', act: 'sigh' },
  ],
};

// THE THIN CRUST (optional: Z on the wound-up chain bridge's post on the island, 21,9). Bramble hangs off the chain.
// Walks keep to the island, x 19-21, rows 9-10 (the slagheap is on the far bank, x 30-32, row 6).
export const THE_THIN_CRUST = {
  id: 'the_thin_crust',
  room: 'sr_thin_crust',
  once: true,
  sees: ['the_thin_crust'],
  actors: PAIR(17, 10, 17, 11),
  steps: [
    { do: 'walk', who: 'player', to: { x: 20, y: 10 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 19, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 21, y: 10 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 25, y: 10 } },
    { do: 'say', text: 'From this shore of the island a chain bridge crossed to the far bank once. Both its posts still stand. The chain has been wound up round this one, tight, out of reach of the slag.' },
    { do: 'camera' },
    { do: 'say', who: 'bramble', text: '{determined}I\'ll unwind it.' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'sound', name: 'clink' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'sound', name: 'clink' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', text: 'Bramble hangs off the chain with all his weight, both feet off the ground. The chain doesn\'t notice.' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', who: 'bramble', text: '{thinking}...And that basket\'s got no fire in it.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}How sad for it.' },
  ],
};

// THE KETTLE (optional: Z on the tin sign at the foot of the climb, 29,15). The cone boils over and Bramble hides
// behind the sign. Walks keep to x 27-29, rows 13-16 (the slagheap is at row 21).
export const THE_KETTLE = {
  id: 'the_kettle',
  room: 'sr_the_kettle',
  once: true,
  sees: ['the_kettle'],
  actors: PAIR(28, 17, 29, 18),
  steps: [
    { do: 'walk', who: 'player', to: { x: 28, y: 15 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 27, y: 16 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 28, y: 14 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 17, y: 7 } },
    { do: 'say', text: 'Above you the hill comes to a point, and the point is open, and something in it is boiling.' },
    { do: 'sound', name: 'burst' },
    { do: 'quake', amount: 1.2, seconds: 0.5 },
    { do: 'say', text: 'It heaves. Slag spills over the lip and runs down the channels in its side, hissing, and then stops, and the cone settles again, getting ready.' },
    { do: 'camera' },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 29, y: 14 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', who: 'bramble', text: '{scared}It\'s a KETTLE. A kettle for a GIANT.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}You\'re hiding behind a sign.' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'say', who: 'bramble', text: '{worried}It\'s a good sign.' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', who: 'ves', text: '{determined}Then we do what it says. And we don\'t stand in the spout.' },
  ],
};

// THE HERMIT'S POOL: Shellback. Then the fight (spared: shellback_spared; beaten: shellback_beaten). Forced, the
// trigger across the way in at x 22.
export const THE_SHELLBACK = {
  id: 'the_shellback',
  room: 'sr_hermits_pool',
  once: true,
  actors: [
    // It takes over from the scale in the pool (the room's prop, cast 'shell').
    { id: 'shell', look: 'anim:shellback_ow_idle', x: 13, y: 8, plays: 'shell', centered: true, animation: 'shellback_ow_idle', speed: 0.45 },
    { id: 'ves', look: 'prop:vesper_stand', x: 23, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 23, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],
  steps: [
    { do: 'music', song: null },
    { do: 'walk', who: 'ves', to: { x: 20, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 20, y: 11 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 19, y: 10 } },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'camera', to: { x: 15, y: 9 } },
    { do: 'say', text: 'A round pool of slag, very quiet. In the middle of it a great black scale stands up on its edge, like a shell left on a beach.' },
    { do: 'walk', who: 'bramble', to: { x: 19, y: 11 }, pace: 30 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', who: 'bramble', text: '{thinking}That one\'s got eyes.' },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 2, seconds: 0.4 },
    { do: 'animate', who: 'shell', animation: 'shellback_ow_rise', speed: 0.15, once: true, seconds: 1.8 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 21, y: 10 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'animate', who: 'shell', animation: 'shellback_ow_stand', speed: 0.2 },
    { do: 'say', text: 'The scale heaves up out of the slag, and under it are legs, a great many, and two claws like coal shovels. A hermit crab as big as a cart, wearing the scale for a shell.' },
    { do: 'quake', amount: 0.6, seconds: 0.2 },
    { do: 'say', who: 'shell', text: '"VISITORS. In MY pool. Looking at MY shell."' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'shell', text: '"Nobody asked you round. Go back round."' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{bored}We were only passing.' },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 1, seconds: 0.3 },
    { do: 'say', who: 'shell', text: '"Then pass FASTER."' },
    { do: 'camera', to: { x: 17, y: 9 } },
    { do: 'battle', enemy: 'shellback', who: 'shell', spared: 'shellback_spared', defeated: 'shellback_beaten' },
  ],
};

// THE LADLE BRIDGE (optional: Z on the smelting chain's post at 17,14). Bramble tugs the chain and sets every ladle
// swinging. Walks keep to x 15-17, rows 15-16 (the toad patrols x 25-30, row 17).
export const THE_LADLE_BRIDGE = {
  id: 'the_ladle_bridge',
  room: 'sr_ladle_bridge',
  once: true,
  sees: ['the_ladle_bridge'],
  actors: PAIR(14, 16, 14, 17),
  steps: [
    { do: 'walk', who: 'player', to: { x: 16, y: 16 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 15, y: 15 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 15 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 21, y: 9 } },
    { do: 'say', text: 'Across the gorge hangs the old smelting chain, and off it by their handles hang the ladles: iron pots as big as baths, swinging a little in the heat.' },
    { do: 'say', text: 'On the far bank stands a squat furnace with a great iron drum on it, and the chains of the last ladles are wound round the drum.' },
    { do: 'camera' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}BATHS. In the AIR.' },
    // He gives the chain a tug, to see. All of it answers.
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'creak' },
    { do: 'quake', amount: 0.4, seconds: 0.3 },
    { do: 'say', text: 'Out over the gorge the whole chain shivers, and the ladles swing on it, creaking, one after another, all the way across.' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'bramble', text: '{sheepish}...I didn\'t mean all of them.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', who: 'ves', text: '{thinking}...There are rings on that chain. Look. Between the ladles.' },
  ],
};

// THE VENT LANE: Slagside, as you come up off the hot road (forced, the trigger across the top of the road, row 17).
// A child comes down the lane at a run; Umber waves from his door. No monsters here.
export const SLAGSIDE_HELLO = {
  id: 'slagside_hello',
  room: 'ss_vent_lane',
  once: true,
  actors: [
    ...PAIR(17, 19, 18, 19),
    { id: 'umber', look: 'prop:ss_potter', x: 23, y: 12, plays: 'ss_umber', animation: 'ss_potter', speed: 0.5 },
    { id: 'child', look: 'prop:ss_child', x: 20, y: 14, plays: 'ss_children', animation: 'ss_child', speed: 0.35 },
  ],
  steps: [
    { do: 'walk', who: 'player', to: { x: 17, y: 15 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 16, y: 15 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 19, y: 15 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 17, y: 11 } },
    { do: 'say', text: 'At the top of the road the cliff opens into a street, and the street is every colour. Roofs of glazed tile, green and blue and yellow. Pots stacked in every doorway. Pots in the vents all along the lane, firing.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}Ves! It\'s COLOURS!' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: '{surprised}...I\'d forgotten there were any.' },
    { do: 'face', who: 'umber', dir: 'down' },
    { do: 'act', who: 'umber', act: 'hop' },
    { do: 'say', who: 'umber', text: 'Oh! Visitors! Mind the pots. Mind those pots too. Actually, mind all of them.' },
    { do: 'act', who: 'umber', act: 'bounce' },
    { do: 'say', who: 'umber', text: 'Welcome to Slagside! Best weather in a hundred years. Every year.' },
    // A child comes down the lane at a run and stops dead in front of Bramble.
    { do: 'walk', who: 'child', to: { x: 19, y: 14 }, fast: true },
    { do: 'face', who: 'child', dir: 'down' },
    { do: 'act', who: 'child', act: 'land' },
    { do: 'say', who: 'child', text: 'Are you a HERO?' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: '{surprised}...' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{grin}YES.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}He is today.' },
    { do: 'act', who: 'child', act: 'bounce' },
    { do: 'walk', who: 'child', to: { x: 20, y: 14 }, fast: true },
    { do: 'camera' },
  ],
};

// THE KILN TERRACE: the glaze game (Z on the glaze table). Paint a plate; it hangs in the Glaze House after.
export const THE_GLAZE_GAME = {
  id: 'the_glaze_game',
  room: 'ss_kiln_terrace',
  sees: ['plate_painted'],
  actors: [
    ...PAIR(21, 12, 25, 12),
    { id: 'potter', look: 'prop:ss_potter', x: 19, y: 8, plays: 'ss_wheel_potter' },
  ],
  steps: [
    // (draft, 29 Nov 2026) Movement: the potter leaves the wheel and comes over, the other two crowd in to watch, and the
    // plate is carried to the kiln at the end. Walks keep to x 14-25, rows 8-12 (the wheel is at 20,9, the table 23,11).
    { do: 'walk', who: 'player', to: { x: 22, y: 12 }, pace: 40, wait: false },
    { do: 'walk', who: 'potter', to: { x: 21, y: 8 }, pace: 36 },
    { do: 'walk', who: 'potter', to: { x: 23, y: 10 }, pace: 36 },
    { do: 'face', who: 'potter', dir: 'down' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'say', who: 'potter', text: 'Go on, then. Brush, plate, glaze. Paint whatever you like. It goes in the kiln and it comes out how it comes out.' },
    {
      do: 'choose', who: 'potter', question: 'Paint what?',
      options: [
        { text: 'The land as it was', then: [
          { do: 'say', text: 'You paint a green hill, as green as the glaze goes, and a blue sky over it, and a white dot on the hill for a sheep.' },
          { do: 'say', who: 'potter', text: 'That\'s how the old ones tell it. You\'ve got the sheep too round. Nobody knows what shape they were.' },
        ] },
        { text: 'Bramble', then: [
          { do: 'say', text: 'You paint Bramble. It\'s mostly a big round head and a lot of brown.' },
          { do: 'say', who: 'bramble', text: '{glee}That\'s ME. Ves, that\'s ME on a PLATE.' },
        ] },
        { text: 'Ves', then: [
          { do: 'say', text: 'You paint Ves. It\'s mostly umbrella.' },
          { do: 'say', who: 'ves', text: '{bored}Accurate.' },
        ] },
        { text: 'A toad', then: [
          { do: 'say', text: 'You paint a toad. It looks a lot like a rock.' },
          { do: 'say', who: 'potter', text: 'Ha! That\'s the toad rock. Everybody paints the toad rock.' },
        ] },
      ],
    },
    { do: 'walk', who: 'bramble', to: { x: 24, y: 12 }, ease: 'settle', wait: false },
    { do: 'walk', who: 'ves', to: { x: 21, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'act', who: 'potter', act: 'nod' },
    // The potter takes the plate off to the kiln, holding it out flat like something hot.
    { do: 'walk', who: 'potter', to: { x: 16, y: 10 }, pace: 34 },
    { do: 'walk', who: 'potter', to: { x: 14, y: 8 }, pace: 34 },
    { do: 'face', who: 'potter', dir: 'up' },
    { do: 'sound', name: 'thud' },
    { do: 'wait', seconds: 0.5 },
    { do: 'walk', who: 'potter', to: { x: 19, y: 8 }, pace: 40, wait: false },
    { do: 'say', text: 'The plate goes in with the next firing. When it comes out, they hang it in the Glaze House with all the others.' },
  ],
};

// THE FAR LEDGE (plays as you come in, at x 5; Cinnabar's own talk after has the same warning). The hills
// breathe out, Ves puts her umbrella up against the ash, and shakes it off after. Mostly onto Bramble. No monsters.
export const THE_FAR_LEDGE = {
  id: 'the_far_ledge',
  room: 'ss_far_ledge',
  once: true,
  sees: ['the_far_ledge'],
  actors: [
    ...PAIR(8, 8, 8, 9),
    { id: 'cinnabar', look: 'prop:ss_elder', x: 13, y: 10, plays: 'ss_elder_cinnabar', animation: 'ss_elder', speed: 0.6 },
    { id: 'sienna', look: 'prop:ss_elder', x: 14, y: 10, plays: 'ss_elder_sienna', animation: 'ss_elder', speed: 0.65 },
  ],
  steps: [
    { do: 'walk', who: 'player', to: { x: 11, y: 9 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 12, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 9 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 20, y: 8 } },
    { do: 'say', text: 'At the end of the village the ledge looks east, over low black hills. As you watch, all of them breathe out at once: heat comes up out of every crack, the ash lifts off them, and the light goes dim.' },
    { do: 'sound', name: 'hillBreath' },
    { do: 'quake', amount: 1, seconds: 1.2 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 7 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'sound', name: 'umbrella' },
    { do: 'animate', who: 'ves', animation: 'ves_open_umbrella', speed: 0.07, once: true },
    { do: 'wait', seconds: 1.0 },
    { do: 'say', text: 'Then it\'s still again. The ash comes down, soft, on everything.' },
    { do: 'camera' },
    { do: 'say', who: 'bramble', text: '{scared}Did the hills just...' },
    { do: 'face', who: 'cinnabar', dir: 'left' },
    { do: 'say', who: 'cinnabar', text: 'Every so often. They always have, since the day. It all went west out of them, my gran said, like a tide going out the wrong way. And the slag\'s run ever since.' },
    // (draft, 4 Dec 2026) The burning, worse: oftener, and the slag quicker.
    { do: 'say', who: 'cinnabar', text: 'Oftener, this year. And the slag runs quicker than my gran ever saw it.' },
    { do: 'face', who: 'sienna', dir: 'left' },
    { do: 'say', who: 'sienna', text: 'Don\'t go up there when it\'s breathing. Go between.' },
    { do: 'say', who: 'cinnabar', text: 'And whatever you\'ve left behind you in this land, go back for it now. Past the hills there\'s only the mountain.' },
    { do: 'sound', name: 'umbrellaShut' },
    { do: 'animate', who: 'ves', animation: 'ves_close_umbrella', speed: 0.07, once: true },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', text: 'Ves shakes the ash off her umbrella. Mostly onto Bramble.' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'ves', text: '{bored}Between. Right. We can do between.' },
  ],
};

// THE POTTERS' FIRST KILN (the secret; optional: Z on the old kiln, 8,6). Bramble pats it and a hundred years of soot
// comes down on him. No monsters.
export const THE_FIRST_KILN = {
  id: 'the_first_kiln',
  room: 'sr_first_kiln',
  once: true,
  sees: ['the_first_kiln'],
  actors: PAIR(10, 10, 8, 10),
  steps: [
    { do: 'walk', who: 'player', to: { x: 10, y: 9 }, pace: 36 },
    { do: 'walk', who: 'ves', to: { x: 7, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 9, y: 8 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'A low beehive of stone, older than anything up in Slagside, gone cold a long time ago.' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'thud' },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'crumble' },
    { do: 'quake', amount: 0.3, seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'sound', name: 'cough' },
    { do: 'say', text: 'Bramble gives it a friendly pat. A hundred years of soot comes down off the dome in one soft black puff, all over him.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{laughing}It likes you.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{sheepish}...It\'s still warm, though. A bit.' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', text: 'Along the wall stand cups, every one a different colour, and one plain one at the end that has never been used.' },
    { do: 'say', who: 'bramble', text: '{thinking}There\'s one for everybody.' },
    { do: 'say', who: 'ves', text: '{smile}And a spare. For whoever turns up.' },
  ],
};
