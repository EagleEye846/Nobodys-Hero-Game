// CHAPTER 6 BANTER (draft, 23 November 2026): short talks between Ves and Bramble along the Ash
// Road, in Hearth, the buried woods and the last camp. Each one plays once, from a trigger in its
// room (a side spot, a view, a save point, the way out after a puzzle or a fight). None of them is
// needed to get on. No walks, so they never cross a monster's patrol; the two step in wherever they
// were following you. The hero never speaks. The full list, and where each plays, is in
// notes/docs/ch6-banter-2026-11-23.md. Every line here is a draft.
//
// Bramble across them: scared of the storm, then useful (he knows chimney smoke), then braver on his
// own (the long minute), then the one who wants to come back for things (the pot, the step, the bell).

const PAIR = (vx, vy, bx, by) => [
  { id: 'ves', look: 'prop:vesper_stand', x: vx, y: vy, portrait: 'vesper', plays: 'vesper' },
  { id: 'bramble', look: 'prop:bramble_stand', x: bx, y: by, portrait: 'bramble', plays: 'bramble' },
];

// --- Area 1, the Ash Road ---

// THE CINDER FIELD, the open ash in the north-east corner, off the road. (draft)
// (27 Nov 2026) Optional: Z on the feathers (31,5). Bramble stamps a loop of good deep prints, and the
// ash fills them in anyway. Walks: Ves to (33,4), Bramble to (30,6), then round (28,7), (26,7), (27,5),
// (29,6) and back: open ash west of the feathers, clear of the snag (25,6). The monsters keep to rows 11-14.
export const BANTER_PRINTS_FILL = {
  id: 'banter_prints_fill',
  room: 'ash_cinder_field',
  once: true,
  sees: ['banter_prints_fill'],
  actors: PAIR(31, 5, 30, 6),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 33, y: 4 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 30, y: 6 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'A few grey feathers on the ash. Whatever dropped them left no prints at all. Behind you, your own are already going soft.' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: '{worried}Ves. We\'re getting rubbed out.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}Good. Nobody can follow us.' },
    { do: 'say', who: 'bramble', text: '{thinking}...What if somebody wants to?' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: '{determined}I\'ll make them DEEP ones.' },
    // Stamp, stamp, stamp, all the way round.
    { do: 'sound', name: 'stepAsh' },
    { do: 'walk', who: 'bramble', to: { x: 30, y: 6 }, via: [{ x: 28, y: 7 }, { x: 26, y: 7 }, { x: 27, y: 5 }, { x: 29, y: 6 }, { x: 30, y: 6 }], pace: 34 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'He turns round to admire them. They are already going soft.' },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{laughing}Then they\'ll have to be quick.' },
  ],
};

// THE OPEN FLATS, the south-west corner, out of the storm's way (x 1-4, rows 14-16). (draft)
export const BANTER_STORM_COAT = {
  id: 'banter_storm_coat',
  room: 'ash_storm_flats',
  once: true,
  // (27 Nov 2026) Optional: Z on the scarecrow (7,12). Walks: Ves to (5,12), Bramble tucked in behind her
  // at (4,12); he goes "in front" to (6,13), the scarecrow's sack flaps, and he's back behind her coat.
  // Open ash in the south-west; the gull keeps to rows 4-6, the beetle to x 18-24.
  sees: ['banter_storm_coat'],
  actors: PAIR(3, 15, 2, 15),
  steps: [
    // Low in the room: the words go at the top so the two of them can be seen.
    { do: 'textbox', top: true },
    { do: 'walk', who: 'ves', to: { x: 5, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: 'Between storms, the flats go very still. Bramble still has a fistful of the back of Ves\'s coat.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{sly}You can let go of my coat now.' },
    { do: 'say', who: 'bramble', text: '{worried}I\'m not holding it. I\'m keeping it on you.' },
    { do: 'say', who: 'ves', text: '{smile}...Very kind.' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: '{determined}Next storm, I\'ll go in front. Look. Like this.' },
    // In front he goes: right up to the scarecrow.
    { do: 'walk', who: 'bramble', to: { x: 6, y: 13 }, pace: 30 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'wait', seconds: 0.6 },
    { do: 'sound', name: 'rustle' },
    { do: 'say', text: 'A breath of wind lifts the scarecrow\'s sack head, and it nods at him.' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 12 }, via: [{ x: 4, y: 13 }, { x: 4, y: 12 }], fast: true },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{laughing}In front, was it?' },
    { do: 'say', who: 'bramble', text: '{worried}Next storm. I said NEXT storm.' },
  ],
};

// THE WAYSTATION, south of the old road where the small boot prints go off into the ash (x 20-26,
// rows 9-12). They never fill in (src/overworld/ashTouches.js, foxprints). Nobody says whose. (draft)
export const BANTER_STUBBORN_PRINTS = {
  id: 'banter_stubborn_prints',
  room: 'ash_waystation',
  once: true,
  // (27 Nov 2026) Optional: Z on the trough (24,10), by the prints. Bramble tries his boot in one: it fits.
  // Walks: Ves to (21,10), Bramble to (22,9) on the line of prints; open ash, no monsters in the room.
  sees: ['banter_stubborn_prints'],
  actors: PAIR(22, 10, 21, 11),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 21, y: 10 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 9 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', text: 'A line of small boot prints goes along by the trough, off into the ash, and comes back. Yours fill in behind you. These don\'t.' },
    { do: 'say', who: 'bramble', text: '{surprised}Ves. Ours go away. Those ones don\'t.' },
    { do: 'say', who: 'ves', text: '{surprised}...Fresh. Or very stubborn.' },
    // He puts his own boot in one, to see.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'say', text: 'Bramble puts his boot in one of them. It fits.' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 10 }, ease: 'back', pace: 40 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{worried}They\'re small. Nearly as small as mine.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}Then whoever it is, you can take them.' },
    { do: 'act', who: 'bramble', act: 'nod' },
  ],
};

// THE DRIFT CUT, by the shelf in the east hollow, under the purse. (draft)
// (27 Nov 2026) Optional: Z on the crow at the end of the shelf (36,4), looking east. Bramble hops and
// hops to see what it's looking at, and the crow, having seen enough, goes. Walks: Ves to (34,6),
// Bramble to (35,5); open ash by the shelf. The gull and the milestone keep to rows 10-13.
export const BANTER_CHIMNEY_SMOKE = {
  id: 'banter_chimney_smoke',
  room: 'ash_drift_cut',
  once: true,
  sees: ['banter_chimney_smoke'],
  // The crow takes over from the crow prop (cast: 'cut_crow'), and flies off over the rock at the end.
  actors: [...PAIR(35, 4, 34, 4), { id: 'crow', look: 'prop:cl6_crow', x: 36, y: 4, plays: 'cut_crow', animation: 'cl6_crow', speed: 0.3 }],
  steps: [
    { do: 'walk', who: 'ves', to: { x: 34, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 35, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', text: 'A crow sits at the end of the shelf, looking east over the rock, very hard, at something.' },
    { do: 'say', who: 'bramble', text: '{thinking}What\'s it looking at?' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', text: 'At the top of each hop you can just see over: far off, thin threads of smoke going up out of the grey.' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{surprised}Ves! Smoke!' },
    { do: 'say', who: 'ves', text: '{bored}Everything out here smokes.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'say', who: 'bramble', text: '{determined}No, look. Burning goes everywhere. Chimneys go straight up. Mum says.' },
    { do: 'act', who: 'ves', act: 'hop' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', who: 'ves', text: '{surprised}...Chimneys.' },
    { do: 'sound', name: 'flutter' },
    { do: 'walk', who: 'crow', to: { x: 38.5, y: 1 }, ease: 'in', arc: 18, pace: 110, wait: false },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'wait', seconds: 0.3 },
    { do: 'leave', who: 'crow', instant: true },
    { do: 'say', text: 'The crow has seen enough. It goes.' },
  ],
};

// THE TOWN GATE, after the Heath Hart (beaten or spared), on the way up to the gate (x 20,
// rows 6-16), until the gate is dug. Only a joke (his mum's bread oven, in the woods); not a hint
// at anything, and never built on (23 Nov 2026). (draft)
export const BANTER_HOT_END = {
  id: 'banter_hot_end',
  room: 'ash_town_gate',
  once: true,
  // (27 Nov 2026) Optional: Z on the well (23,6). Bramble gives the tine back, finds out about his hands,
  // and plunges them down the well, into the ash. Walks: Ves to (21,8), Bramble to (22,7), then a
  // lunge at the well's rim. Open ash; no monsters in the room.
  sees: ['banter_hot_end'],
  actors: PAIR(19, 10, 18, 11),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 21, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 7 }, ease: 'settle' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', text: 'Bramble has been carrying the Hart\'s tine for you a while. He holds it by the end that glows.' },
    { do: 'say', who: 'ves', text: '{surprised}Bramble. That\'s the hot end.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}Is it?' },
    { do: 'face', who: 'bramble', at: 'player' },
    { do: 'say', text: 'He turns it round, looks at the ember in its tip for a while, and gives it back to you.' },
    { do: 'say', who: 'bramble', text: '{grin}It\'s nice and warm.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{scared}...VERY warm!', shake: true },
    // Straight to the well with both hands.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'crumble' },
    { do: 'quake', amount: 0.4, seconds: 0.2 },
    { do: 'say', text: 'He plunges both arms down the well, as far as they go, flapping. A grey cloud comes up out of it, all round him.' },
    { do: 'sound', name: 'cough' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{laughing}Better?' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{grin}...Grey. But better.' },
  ],
};

// --- Area 2, Hearth ---

// THE SWEPT STREET, after Ferris on the barrel: walk up to the stoat at her step (x 4-8, rows 6-7). (draft)
export const BANTER_TEA_AFTER = {
  id: 'banter_tea_after',
  room: 'hearth_swept_street',
  once: true,
  // (27 Nov 2026) Optional: Z on the stoat (6,7), after Ferris on the barrel. She never stops sweeping, and
  // every swish gets Bramble's boots; he hops out of the way of each one. Walks: Bramble to (5,8), Ves to
  // (8,8); the road in front of her step.
  sees: ['banter_tea_after'],
  actors: PAIR(5, 8, 4, 8),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 8, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 5, y: 8 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', text: 'The stoat is still sweeping her step. Swish. Swish.' },
    { do: 'say', who: 'bramble', text: '{thinking}Does he ever get there? The fox? To the dragon?' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', text: '"He gets as far as he gets," says the stoat, not looking up, and sweeps his boots. "Then he comes back for his tea."' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}Sensible fox.' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 9 }, ease: 'out', arc: 6, pace: 50 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{determined}I\'d come back for tea too. After. ...Somewhere she isn\'t sweeping.' },
  ],
};

// THE BANKED FIRE, by the save point, after Nan has read her letter (x 1-4, rows 9-11). (draft)
export const BANTER_A_DOG = {
  id: 'banter_a_dog',
  room: 'hearth_inn',
  once: true,
  // (27 Nov 2026) Optional: Z on the fire (1,3), after Nan's letter. Bramble worries about the dog, then
  // offers Nan the only one to hand: himself. Walks: Ves to (2,6), Bramble to (3,5), by Nan's chair (4,5);
  // the floor by the hearth, clear of the tables.
  sees: ['banter_a_dog'],
  actors: PAIR(3, 10, 2, 10),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 2, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 3, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}Ves. You told Nan we\'d find her a dog.' },
    { do: 'say', who: 'ves', text: '{smile}I did.' },
    { do: 'say', who: 'bramble', text: '{worried}The only dogs out here are the charcoal ones. And they\'re all waiting for somebody else.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}...Then we\'ll find one that isn\'t.' },
    { do: 'wait', seconds: 0.5 },
    { do: 'emote', who: 'bramble', emote: '!' },
    // Unless.
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: '{grin}...Woof.' },
    { do: 'say', text: 'Nan looks down at him over her needles, for a long moment. Then she pats him on the head, twice, and goes back to her knitting.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{proud}She likes me.' },
    { do: 'say', who: 'ves', text: '{laughing}We\'re still finding her a dog.' },
  ],
};

// THE POT GARDEN, Bramble's own pot, after Sallow's talk. (draft)
// (27 Nov 2026) Optional: Z on his pot (16,14). He gives it a drink from his cupped hands, to keep it
// going, though there's nothing in it. Walks: Ves to (14,15), Bramble to (17,15), crouching at the pot;
// south of Sallow's round (row 12).
export const BANTER_FOR_LATER = {
  id: 'banter_for_later',
  room: 'hearth_pot_garden',
  once: true,
  sees: ['banter_for_later'],
  actors: PAIR(16, 4, 15, 4),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 14, y: 15 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 15 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', text: 'One empty pot with a stick in it. On the stick, in Sallow\'s hand: "Bramble\'s, for later."' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{proud}That one\'s mine.' },
    { do: 'say', who: 'ves', text: '{smile}The only pot in Hearth with nothing in it.' },
    // He gives it a drink anyway.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'splash' },
    { do: 'say', text: 'Bramble cups his hands, breathes on them, and pours nothing into it, very carefully, all the way round.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{grin}Mum says if you\'ve got something for later, you have to come back for it.' },
    { do: 'say', who: 'ves', text: '{bored}And water it. Apparently.' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'ves', text: '{smile}...Your mum\'s clever.' },
  ],
};

// THE NORTH TRENCH, by Tom Ashby's swept step, after Haw's warning (x 1-3, rows 15-16). (draft)
export const BANTER_OUR_STEP = {
  id: 'banter_our_step',
  room: 'hearth_north_trench',
  once: true,
  // (27 Nov 2026) Optional: Z on the broom (6,15), after Haw's warning. Bramble sweeps Tom Ashby's step,
  // three good sweeps, and the third one sweeps the cat. Walks: Ves to (4,17), Bramble to (6,16) for the
  // broom, then (4,16) below the step; the cat (cast 'step_cat') hops off to (1,16). Open floor south of
  // the houses, well clear of Haw (10,12). No monsters in the room.
  sees: ['banter_our_step'],
  actors: [...PAIR(3, 16, 2, 16), { id: 'cat', look: 'prop:cl6_cat', x: 5, y: 15, plays: 'step_cat' }],
  steps: [
    { do: 'walk', who: 'ves', to: { x: 4, y: 17 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 16 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'bramble', text: '{worried}Ves. We haven\'t got a step. To sweep before we go.' },
    { do: 'say', who: 'ves', text: '{thoughtful}Mine\'s at Heralds\' Rest. ...Somebody else\'s now, I expect.' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'sound', name: 'pickup' },
    { do: 'say', text: 'Bramble takes the old broom, very seriously, and goes to Tom Ashby\'s step.' },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 16 } },
    { do: 'face', who: 'bramble', dir: 'up' },
    // One. Two. Three.
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'cat', act: 'startle' },
    { do: 'walk', who: 'cat', to: { x: 1, y: 16 }, ease: 'out', arc: 10, pace: 70 },
    { do: 'act', who: 'cat', act: 'land' },
    { do: 'say', text: 'Three good sweeps. The third one takes the cat with it. The cat lands on its feet, and looks at him.' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{laughing}Very thorough.' },
    { do: 'act', who: 'bramble', act: 'bounce', wait: false },
    { do: 'say', who: 'bramble', text: '{determined}There. That one\'s ours as well, now. For when we come back.' },
  ],
};

// --- Area 3, the buried woods ---

// THE WOODWARD'S WAY, the bottom of the slope, past the burnt brambles (draft; made optional 27 Nov 2026):
// Z on the old stump in the corner (32,18), only reachable once the relay is done. Bramble climbs up on the
// stump to see every basket he lit at once, and comes down again less well than he went up. Walks: Ves to
// (30,17), Bramble to (31,17), up onto the stump and off it again. The monsters keep west of x 28.
export const BANTER_BASKETS_LIT = {
  id: 'banter_baskets_lit',
  room: 'aw_woodwards_way',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the stump goes back to its usual words.
  sees: ['banter_baskets_lit'],
  actors: PAIR(30, 17, 31, 17),
  steps: [
    // Low in the room: the words go at the top so the two of them can be seen.
    { do: 'textbox', top: true },
    { do: 'walk', who: 'ves', to: { x: 30, y: 17 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 31, y: 17 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'say', text: 'Behind you, all the way back up the slope, every one of the woodwards\' baskets is burning.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{proud}I did those. All of them.' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: '{smile}You did.' },
    // Up onto the stump, to see them all at once.
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'walk', who: 'bramble', to: { x: 32, y: 18 }, ease: 'out', arc: 9, pace: 40 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', who: 'bramble', text: '{thinking}I thought the fire would be the scary bit. It\'s the walking in between.' },
    // The stump has other ideas.
    { do: 'sound', name: 'creak' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 31, y: 17 }, ease: 'in', arc: 6, pace: 60 },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{laughing}That\'s most things.' },
  ],
};

// THE MARKED OAK, after the marks (draft; made optional 27 Nov 2026): Z on the oak (11,6). Bramble goes up
// on his toes to the badly cut seven, asks what counts as worth cutting, and runs a finger down Ferris's
// seven: it gives him a splinter. Walks: Bramble to (14,7) under the blaze, Ves to (15,8). No monsters.
export const BANTER_WORTH_CUTTING = {
  id: 'banter_worth_cutting',
  room: 'aw_marked_oak',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the oak goes back to its usual words.
  sees: ['banter_worth_cutting'],
  actors: PAIR(15, 8, 14, 7),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 15, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 7 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    // Up on his toes, to look at the seven.
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{thinking}Ves. What counts? As worth cutting.' },
    { do: 'say', who: 'ves', text: '{sly}Not soup.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{surprised}The soup was REALLY good, though.' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: '{smile}It was. Still doesn\'t count.' },
    // He runs a finger down Ferris's seven. It bites back.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'wait', seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', text: 'Bramble runs a finger down the fresh seven, and the seven gives him a splinter.' },
    { do: 'say', who: 'bramble', text: '{scared}OW. It BIT me.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{sly}Ferris did that one. Course it did.' },
  ],
};

// THE THRESHING FLOOR, past the burnt brambles at the way out (x 31-32, row 8): only reachable
// after the puzzle, which needs Bramble left by the crack on his own. (draft)
export const BANTER_LONG_MINUTE = {
  id: 'banter_long_minute',
  room: 'aw_threshing_floor',
  once: true,
  actors: PAIR(31, 8, 30, 8),
  steps: [
    // (27 Nov 2026) Kept on the way out (the one-tile gap past the brambles is a doorway): it can only
    // play after the puzzle, and nothing a prop can wait for marks that. Short, and they move.
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{proud}You left me by the fire on my own for AGES.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: '{smile}About a minute.' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: '{grin}I was brave for all of it.' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: '{sheepish}...Most of it.' },
    { do: 'act', who: 'ves', act: 'nod' },
  ],
};

// THE WOOD'S END, after the Barrow Tortoise (spared or beaten: either way Bramble has its bean pod) (draft;
// made optional 27 Nov 2026): Z on the boundary stone (15,9). Bramble keeps checking his pocket, puts his
// ear to it, and means to water it. Ves backs off. Walks: Bramble to (14,8), Ves to (16,8). The charcur
// keeps to x 20-26, row 11.
export const BANTER_WARM_POCKET = {
  id: 'banter_warm_pocket',
  room: 'aw_wood_end',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the stone goes back to its usual words.
  sees: ['banter_warm_pocket'],
  actors: PAIR(16, 8, 14, 8),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 16, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 8 }, ease: 'settle' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', text: 'Bramble keeps putting a hand on his jacket pocket, where the bean pod is.' },
    // He bends his head right down to the pocket, and listens.
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.9 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{worried}What if it comes up before we get back? In my pocket?' },
    { do: 'say', who: 'ves', text: '{sly}Then you\'ll be the first boy ever with a garden in his jacket.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}...I\'d water it.' },
    { do: 'walk', who: 'ves', to: { x: 17, y: 8 }, ease: 'back', pace: 30 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{laughing}Please don\'t.' },
    { do: 'act', who: 'bramble', act: 'fidget' },
  ],
};

// --- Area 4, the six old camps ---

// THE SCHOLAR'S SHELF (draft; made optional 27 Nov 2026): Z on the last flat stone (26,5). Bramble hops
// back along the scholar's stepping stones, one to the next, never once touching the ash; Ves tells him
// he needn't, and then hops along them after him. Walks: Bramble to the stone at (24,4), then hop by hop
// to (22,4), (20,4), (18,4); Ves after him to (24,4) and (22,4). All on the shelf. No monsters.
export const BANTER_FLAT_STONES = {
  id: 'banter_flat_stones',
  room: 'camps_scholar',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the stone goes back to its usual words.
  sees: ['banter_flat_stones'],
  actors: PAIR(25, 5, 24, 4),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 25, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 24, y: 4 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', at: 'bramble' },
    // Stone to stone. Very carefully.
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 4 }, ease: 'out', arc: 7, pace: 40 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'walk', who: 'bramble', to: { x: 20, y: 4 }, ease: 'out', arc: 7, pace: 40 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'say', text: 'Bramble is going along the shelf from flat stone to flat stone, very carefully, never once touching the ash.' },
    { do: 'say', who: 'ves', text: '{smile}You can walk on the ash, you know. He\'s not here to mind.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}He\'d still mind, though.' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 4 }, ease: 'out', arc: 7, pace: 40, wait: false },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', text: 'Ves looks at the ash, and at the stones. For the rest of the shelf, she keeps to the stones too.' },
    { do: 'walk', who: 'ves', to: { x: 24, y: 4 }, ease: 'out', arc: 6, pace: 40 },
    { do: 'act', who: 'ves', act: 'land' },
    { do: 'walk', who: 'ves', to: { x: 22, y: 4 }, ease: 'out', arc: 6, pace: 40 },
    { do: 'act', who: 'ves', act: 'land' },
  ],
};

// THE TWO TREES (draft; made optional 27 Nov 2026): Z on the sisters' cold fire (16,11). The two sit down
// at it. Bramble asks his question; Ves answers it badly, then properly, and then pokes him over with the
// handle of her umbrella so nobody has to be serious any more. Walks: Ves to (15,12), Bramble to (17,12),
// and over onto his back at (18,12). No monsters.
export const BANTER_GO_ON = {
  id: 'banter_go_on',
  room: 'camps_two_trees',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the fire goes back to its usual words.
  sees: ['banter_go_on'],
  actors: PAIR(15, 12, 17, 12),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 15, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'ves', act: 'crouch', wait: false },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 1 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{worried}Ves. If only one of us could go on. Like the sisters. Would you?' },
    { do: 'say', who: 'ves', text: '{smile}Course. I\'ve got the umbrella.' },
    { do: 'say', who: 'bramble', text: '{sad}Ves.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{thoughtful}...Then I\'d come back down for you. And shout at you all the way up.' },
    { do: 'wait', seconds: 0.6 },
    // And that's enough of that: a poke with the umbrella handle, and over he goes.
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'clack' },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 12 }, ease: 'out', arc: 4, pace: 50 },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'ves', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{grin}...Okay.' },
  ],
};

// THE LAST FIRE, at the east edge where the ground starts to glow, after the_last_fire (draft; made
// optional 27 Nov 2026): Z on the warm scorched ground (26,8). Bramble puts a hand flat on it, then unties
// Haddock's bell, still not rung, and looks at it a long time, and ties it back on. Quiet, and slow.
// Walks: Bramble to (29,8), facing east; Ves to (28,7). No monsters.
export const BANTER_NOT_YET = {
  id: 'banter_not_yet',
  room: 'camps_last_fire',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the ground goes back to its usual words.
  sees: ['banter_not_yet'],
  actors: PAIR(28, 7, 29, 8),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 28, y: 7 }, pace: 30, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 29, y: 8 }, pace: 30 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 1.2 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', text: 'Where the cracks begin to glow, Bramble unties Haddock\'s bell from his belt and looks at it for a long time.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'wait', seconds: 1.6 },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', text: 'Then he ties it back on.' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'say', who: 'bramble', text: '{determined}Not yet.' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: '{smile}Not yet.' },
  ],
};

// =====================================================================================================
// MORE SIDE CHATTER (23 November 2026, job 17, draft): twenty-one more optional talks in the same
// way, in the side spots of areas 1, 2, 3 and 5 and the old camps. Same rules: no walks, once each,
// the hero never speaks, no puzzle answers ahead of the player. Listed in
// notes/docs/ch6-banter-2026-11-23.md ("Second batch").
// =====================================================================================================

// --- Area 1, the Ash Road (more) ---

// THE BURIED ROAD, the north-east corner past the cracks. (draft)
// (27 Nov 2026) Optional: Z on the burnt cart (28,4). Bramble scuffs up a cobble by it and follows the
// old road west with his boot, nose down, straight to the edge of the hot crack (x 25). Walks: Ves to
// (31,5), Bramble to (30,6), then along row 6 to (26,6) (no side of the cart you can stand on is on row 6).
// The monsters keep to row 10.
export const BANTER_ROAD_UNDER = {
  id: 'banter_road_under',
  room: 'ash_buried_road',
  once: true,
  sees: ['banter_road_under'],
  actors: PAIR(30, 3, 29, 3),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 31, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 30, y: 6 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'say', text: 'Bramble scuffs at the ash with his boot. Under it is a flat old cobble, and another, and another.' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{surprised}Ves! There\'s a road under here. A proper one!' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}There was a road everywhere, before it was all ash.' },
    { do: 'say', who: 'bramble', text: '{determined}Then I\'m going to see where it goes.' },
    // Scuff, scuff, along the cobbles, eyes on his boots.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'walk', who: 'bramble', to: { x: 26, y: 6 }, pace: 18 },
    { do: 'sound', name: 'forgeHitHiss' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 27.5, y: 6 }, ease: 'out', arc: 8, pace: 60 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{scared}It goes in the FIRE!', shake: true },
    { do: 'say', who: 'ves', text: '{laughing}Where it always did, then. Just hotter.' },
  ],
};

// THE TIDELINE, a pool left in the sand, west of the first-ash line (x 6-9, rows 10-12). (draft)
export const BANTER_LAST_OF_THE_SEA = {
  id: 'banter_last_of_the_sea',
  room: 'ash_tideline',
  once: true,
  // (27 Nov 2026) Optional: Z on the rings in the pool (6,11). Bramble says hello to it, politely dips a
  // finger in, and tastes it. Walks: Ves to (8,11), Bramble to (7,12); wet sand by the pool. The monsters
  // keep to the east end (x 19-34).
  sees: ['banter_last_of_the_sea'],
  actors: PAIR(8, 11, 7, 12),
  steps: [
    { do: 'textbox', top: true },
    { do: 'walk', who: 'ves', to: { x: 8, y: 11 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 7, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'say', text: 'In the sand, a pool no bigger than a table. The last of the sea, left behind when the rest went out.' },
    { do: 'say', who: 'bramble', text: '{worried}Ves. Nobody told it to go.' },
    { do: 'say', who: 'ves', text: '{bored}No. It just got left.' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'say', who: 'bramble', text: '{determined}Then I\'ll say hello. So it knows somebody noticed.' },
    // He crouches at the edge, waves, and, to be polite, dips a finger in.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'splash' },
    { do: 'say', text: 'Bramble waves at the pool. Then, to be polite, he dips a finger in it. Then he puts the finger in his mouth.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'bramble', text: '{scared}It\'s SALTY!', shake: true },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{laughing}It\'s the sea, Bramble. What did you think it tasted of?' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}...Fish?' },
  ],
};

// THE SEABED, the east end, where the sand runs out. (draft)
// (27 Nov 2026) Optional: Z on the shells in the sand (30,8). Bramble picks one up, listens for the sea,
// gives it a shake and gets an ear full of sand. Walks: Ves to (28,7), Bramble to (31,9); bare sand.
// No monsters in the room.
export const BANTER_A_SHELL = {
  id: 'banter_a_shell',
  room: 'ash_seabed',
  once: true,
  sees: ['banter_a_shell'],
  // The shells take over from the prop (cast: 'seabed_shell'), and go into his pocket.
  actors: [...PAIR(31, 4, 30, 4), { id: 'shell', look: 'prop:shore_shells', x: 30, y: 8, plays: 'seabed_shell' }],
  steps: [
    { do: 'walk', who: 'ves', to: { x: 28, y: 7 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 31, y: 9 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', text: 'A shell lies half out of the sand, white as a plate.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}A SHELL! Ves, it\'s a whole one!' },
    { do: 'say', who: 'ves', text: '{bored}It\'s the bottom of the sea. They\'re allowed to be here.' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'pickup' },
    { do: 'leave', who: 'shell', instant: true },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}Mum has one on the dresser. You hold it up, and it sounds like the sea.' },
    { do: 'say', who: 'ves', text: '{smile}Go on, then.' },
    // He listens. And listens.
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'wait', seconds: 1.2 },
    { do: 'emote', who: 'bramble', emote: '...' },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'sound', name: 'sandThrow' },
    { do: 'say', text: 'Nothing. He gives it a good shake. A great deal of sand comes out of it, and some of it goes in his ear.' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', text: 'He puts it in his pocket anyway.' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{proud}It\'s only quiet because it\'s resting.' },
  ],
};

// THE WAYSTATION, the swept corner in the south-west (x 3-7, rows 10-12). (draft)
export const BANTER_SWEPT_CORNER = {
  id: 'banter_swept_corner',
  room: 'ash_waystation',
  once: true,
  // (27 Nov 2026) Optional: Z on the milestone (4,10). Bramble drags his boot up and down a row of the
  // swept ash, very seriously. Walks: Ves to (6,10), Bramble to (6,12), then (8,12) and back, twice;
  // open ash between the post (5,12) and the burning log (9,12). No monsters in the room.
  sees: ['banter_swept_corner'],
  actors: PAIR(5, 11, 6, 11),
  steps: [
    { do: 'textbox', top: true },
    { do: 'walk', who: 'ves', to: { x: 6, y: 10 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'say', text: 'In this corner the ash lies in neat rows, as if somebody started sweeping and was called away.' },
    { do: 'say', who: 'ves', text: '{sly}Or got tired.' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: '{determined}I\'ll do a bit.' },
    // Scrape, scrape: up the row and back, dragging one boot.
    { do: 'sound', name: 'stepAsh' },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 12 }, pace: 22 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 12 }, pace: 22 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 12 }, pace: 22 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'A few more neat lines appear. Behind them, the first ones are already going soft.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}It\'s ash, Bramble. There\'s no end to it.' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{proud}Then I\'ll do a bit of no end.' },
  ],
};

// --- Area 2, Hearth (more) ---

// THE GATE TRENCH, once you've been welcomed. (draft)
// (27 Nov 2026) Optional: Z on the chimney (20,12). Bramble leans over it to show you the smoke goes
// straight up; it does, straight up his nose. Walks: Ves to (19,10), Bramble to (21,11); the trench floor.
// No monsters in the room.
export const BANTER_STRAIGHT_UP = {
  id: 'banter_straight_up',
  room: 'hearth_gate_trench',
  once: true,
  sees: ['banter_straight_up'],
  actors: PAIR(26, 6, 24, 6),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 19, y: 10 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 21, y: 11 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'say', text: 'A chimney pokes up out of the trench floor. Its smoke goes straight into the sky, thin as thread.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{proud}Straight up. I TOLD you. Look, I\'ll show you.' },
    // He leans right over it, to show you how straight.
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'cough' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 10 }, ease: 'back', pace: 40 },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', text: 'It goes straight up. Straight up Bramble\'s nose.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{laughing}You did tell me.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{grin}Mum\'s always right. It\'s the worst thing about her.' },
    { do: 'say', who: 'ves', text: '{smile}Save that one for when we\'re home.' },
  ],
};

// THE CELLAR ROW, the east end, after Dig's lesson (x 12-16, rows 7-8). (draft)
export const BANTER_DIG_BETTER = {
  id: 'banter_dig_better',
  room: 'hearth_cellar_row',
  once: true,
  // (27 Nov 2026) Optional: Z on the shovel (14,11), after Dibble's lesson. Ves has a go with the shovel and
  // gets a spoonful; Bramble digs with his hands, like a dog, and it all goes over her. Walks: Ves to
  // (15,12), Bramble to (13,12); open floor south of the road, clear of the chute (15,6) and the door.
  sees: ['banter_dig_better'],
  actors: PAIR(14, 8, 13, 8),
  steps: [
    { do: 'textbox', top: true },
    { do: 'walk', who: 'ves', to: { x: 15, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'say', text: 'Ves has a go with the shovel. She gets about a spoonful.' },
    { do: 'say', who: 'bramble', text: '{proud}I\'m better at digging than you.' },
    // And he shows her: hands like a cup, ash out behind him.
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'quake', amount: 0.3, seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'emote', who: 'ves', emote: 'sweat', wait: false },
    { do: 'say', text: 'Ash flies out behind him in a grey fan. All of it goes over Ves.' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{laughing}You dig like a dog.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}Thank you!' },
    { do: 'say', who: 'ves', text: '{laughing}That wasn\'t... fine. Yes. Thank you.' },
  ],
};

// THE OLD SQUARE, the south-east corner, after the square scene (x 24-28, rows 12-14). (draft)
export const BANTER_LIGHT_COBBLES = {
  id: 'banter_light_cobbles',
  room: 'hearth_old_square',
  once: true,
  // (27 Nov 2026) Optional: Z on the boot by the cobbles (10,14), after the square scene. Bramble hops
  // across the dark cobbles only; Ves strolls straight over the light ones. Walks: Bramble to (11,12), then
  // hop by hop along row 12 to (15,12); Ves to (11,13), then along row 13 to (15,13). The cobbles; no monsters.
  sees: ['banter_light_cobbles'],
  actors: PAIR(26, 13, 25, 13),
  steps: [
    { do: 'textbox', top: true },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 12 }, wait: false },
    { do: 'walk', who: 'ves', to: { x: 11, y: 13 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'walk', who: 'bramble', to: { x: 12.5, y: 12 }, ease: 'both', arc: 6, pace: 40 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 12 }, ease: 'both', arc: 6, pace: 40 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'say', text: 'Bramble is crossing the square on the dark cobbles only, one careful hop at a time.' },
    { do: 'say', who: 'ves', text: '{bored}What happens if you step on a light one?' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{scared}I don\'t know. Something.' },
    // So she checks.
    { do: 'walk', who: 'ves', to: { x: 15, y: 13 }, pace: 30 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: 'Ves walks straight across three light cobbles in a row. Nothing happens at all.' },
    { do: 'emote', who: 'bramble', emote: '?' },
    { do: 'say', who: 'bramble', text: '{surprised}...Huh.' },
    { do: 'say', who: 'ves', text: '{sly}Somebody had to check.' },
    { do: 'walk', who: 'bramble', to: { x: 15.5, y: 12 }, ease: 'both', arc: 6, pace: 40 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'say', text: 'He goes on hopping on the dark ones anyway. Just in case.' },
  ],
};

// THE SWEPT STREET, the east end, south of the road (x 39-43, rows 10-11). (draft)
export const BANTER_WHY_SWEEP = {
  id: 'banter_why_sweep',
  room: 'hearth_swept_street',
  once: true,
  // (27 Nov 2026) Optional: Z on the broom by the last door (43,6). Bramble has a go at the step, and the
  // ash comes straight back over it. Walks: Bramble to (42,7), Ves to (41,8); the road.
  sees: ['banter_why_sweep'],
  actors: PAIR(41, 10, 40, 10),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 41, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 42, y: 7 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'rustle' },
    { do: 'say', text: 'Bramble borrows the broom and gives the step two good sweeps. A breath of wind puts all the ash straight back.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}Why do they sweep? It only comes back.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}So they can say they\'ve swept.' },
    { do: 'say', who: 'bramble', text: '{grin}...I like that.' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'rustle' },
    { do: 'say', who: 'ves', text: '{sly}Don\'t. You\'ll start doing it.' },
  ],
};

// THE POT GARDEN, the window-house, after Sallow's talk. (draft)
// (27 Nov 2026) Optional: Z on the window-house (4,7). Forty Brambles; then Ves pulls a face too, and forty
// Veses pull it back. Walks: Ves to (4,9), Bramble to (8,9), facing the glass; Sallow keeps to row 12.
export const BANTER_FORTY_WINDOWS = {
  id: 'banter_forty_windows',
  room: 'hearth_pot_garden',
  once: true,
  sees: ['banter_forty_windows'],
  actors: PAIR(3, 8, 4, 8),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 4, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 9 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: '{surprised}I can see myself in forty windows. Forty of me!' },
    { do: 'say', who: 'ves', text: '{sly}Is it very crowded?' },
    { do: 'say', who: 'bramble', text: '{worried}They all look scared.' },
    { do: 'say', who: 'ves', text: '{sly}They\'re all you.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{grin}...Oh. Hello!' },
    { do: 'say', text: 'Bramble waves. Forty Brambles wave back. He pulls a face. Forty Brambles pull it too.' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', text: 'When she thinks nobody\'s looking, Ves pulls one as well. Forty Veses pull it back at her.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}I SAW that!' },
    { do: 'say', who: 'ves', text: '{laughing}No you didn\'t. Forty of you didn\'t.' },
  ],
};

// --- Area 3, the buried woods (more) ---

// THE LAST LANE, after the wood is seen (draft; made optional 27 Nov 2026): Z on the tree crown at the
// top of the lane (14,2). Bramble knocks on the top of a tree, like a door, to see if anyone's in. The tree
// drops a twig on his head. He says sorry to it. Walks: Bramble to the crown's west side (13,2), Ves to
// (16,3). No monsters in the room.
export const BANTER_TOP_OF_A_WOOD = {
  id: 'banter_top_of_a_wood',
  room: 'aw_last_lane',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the crown goes back to its usual words.
  sees: ['banter_top_of_a_wood'],
  actors: PAIR(16, 3, 13, 2),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 16, y: 3 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 2 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'say', who: 'bramble', text: '{awed}Ves. These are tree TOPS. We\'re walking on the top of a wood.' },
    { do: 'say', who: 'ves', text: '{bored}The wood\'s under us. We\'re just up here.' },
    // He knocks on it. Like a door.
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'thud' },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: '{worried}...Do the trees know?' },
    { do: 'say', who: 'ves', text: '{smile}They\'re very patient trees.' },
    // Not that patient. A twig comes down on him.
    { do: 'sound', name: 'crumble' },
    { do: 'quake', amount: 0.2, seconds: 0.2 },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', text: 'Something snaps, up in the black branches, and a dead twig drops onto Bramble\'s head.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{scared}SORRY! Sorry. I\'ll knock quieter.' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: '{laughing}Or not at all.' },
  ],
};

// THE CHARCOAL RING, after Bramble has carried the ember (draft; made optional 27 Nov 2026): Z on the
// burners' axe in its stump (8,13). Bramble wants applause, so he tries to pull the axe out like a sword
// from a stone. It doesn't move. He goes over backwards, and Ves claps, once. Walks: Bramble to the west
// side of the stump (7,13), Ves to (7,12); he sits down hard at (6,13). The beetle keeps east of x 19.
export const BANTER_NOBODY_CLAPPED = {
  id: 'banter_nobody_clapped',
  room: 'aw_charcoal_ring',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the axe goes back to its usual words.
  sees: ['banter_nobody_clapped'],
  actors: PAIR(7, 12, 7, 13),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 7, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 7, y: 13 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{proud}I carried a whole fire. In my HANDS. And nobody even clapped.' },
    { do: 'say', who: 'ves', text: '{sly}You want clapping, do something hard.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'wait', seconds: 0.4 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: 'Bramble takes hold of the old axe in the stump with both hands.' },
    // He pulls. It has been in that stump for a hundred years.
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'sound', name: 'creak' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'sound', name: 'creak' },
    { do: 'quake', amount: 0.3, seconds: 0.2 },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', text: 'It doesn\'t move. It has been in that stump for a hundred years, and it means to stay.' },
    // His hands slip. Over he goes.
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 13 }, ease: 'out', arc: 5, pace: 70 },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.6 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'sound', name: 'clack' },
    { do: 'say', text: 'Ves claps, once. It is very dry.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{glee}THANK you.' },
    { do: 'say', who: 'ves', text: '{smile}Don\'t get used to it.' },
  ],
};

// THE GREY MEADOW (draft; made optional 27 Nov 2026): Z on the blue flowers up by the north rock (12,4).
// Bramble wonders what the meadow was a meadow of, puts his ear to the ash to listen for cows, and then says
// they got out, firmly. Very firmly. Walks: Ves to (11,5), Bramble to (13,3). The monsters keep east of x 25.
export const BANTER_GOT_OUT = {
  id: 'banter_got_out',
  room: 'aw_grey_meadow',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the flowers go back to their usual words.
  sees: ['banter_got_out'],
  actors: PAIR(11, 5, 13, 3),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 11, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 3 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: '{thinking}Ves. What was it a meadow OF?' },
    { do: 'say', who: 'ves', text: '{bored}Grass. Flowers. Cows, probably.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{sad}...Cows?' },
    // He gets down and puts his ear to the ash. Just to check.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', text: 'Bramble puts his ear to the ash and listens, very hard.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{smile}They got out. Very probably.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'say', who: 'bramble', text: '{determined}I\'m going to say they got out.' },
    { do: 'say', who: 'ves', text: '{smile}Good. Say it loud. {bored}Louder than that. The cows are a long way off.' },
    // He says it firmly. To the whole meadow.
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: '{shout}THEY GOT OUT!', shake: true },
    { do: 'act', who: 'ves', act: 'startle' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'ves', text: '{laughing}...Firmly, I said. Not loudly.' },
  ],
};

// --- Area 5, the ember lands (more) ---

// THE ASH LINE (optional, 27 Nov 2026: Z on the edge of the grey, el_ash_line 10,12). Bramble stands astride the
// line and will not pick a side, so Ves picks one for him. Walks keep to x 8-11, rows 12-14 (the adder is at x 26-32). (draft)
export const BANTER_ON_THE_LINE = {
  id: 'banter_on_the_line',
  room: 'el_ash_line',
  once: true,
  sees: ['banter_on_the_line'],
  actors: PAIR(5, 12, 4, 12),
  steps: [
    { do: 'walk', who: 'player', to: { x: 10, y: 14 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 8, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 9.5, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', text: 'Here the grey stops, all along a line, as neat as a hem. Bramble plants one boot on the grey and one on the black, and won\'t move.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}Look! I\'m in two places at once!' },
    { do: 'say', who: 'ves', text: '{sly}Pick one.' },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'say', who: 'bramble', text: '{grin}No. I\'m going to live here.' },
    // So she picks for him: a poke with the umbrella, and over he goes onto the black.
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'clack' },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 12 }, ease: 'out', arc: 6, pace: 60 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{scared}HOT! This side\'s HOT!', shake: true },
    { do: 'walk', who: 'bramble', to: { x: 9, y: 12 }, arc: 6, fast: true },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'ves', text: '{sly}There. You picked.' },
    { do: 'say', who: 'bramble', text: '{sheepish}...I\'ll live on the grey bit.' },
  ],
};

// THE SCALE FIELD (optional, 27 Nov 2026: Z on the scale lying at el_scale_field 17,14, past the first one). Bramble
// is counting scales, and counts Ves too, to be safe. Walks keep to x 15-18, rows 13-15 (the beetle is at row 18). (draft)
export const BANTER_COUNTING_SCALES = {
  id: 'banter_counting_scales',
  room: 'el_scale_field',
  once: true,
  sees: ['banter_counting_scales'],
  actors: PAIR(6, 7, 5, 7),
  steps: [
    { do: 'walk', who: 'player', to: { x: 16, y: 15 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 15, y: 13 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 19, y: 14 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', text: 'Bramble has been counting scales out loud since the first one.' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'dong' },
    { do: 'say', who: 'bramble', text: '{determined}Eleven. Twelve.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}You don\'t have to count them.' },
    { do: 'say', who: 'bramble', text: '{worried}If I know how many there are, I\'ll know if one goes missing.' },
    { do: 'say', who: 'ves', text: '{sly}...That\'s the most sensible thing you\'ve said all day.' },
    // He looks round for the next one. Ves will do.
    { do: 'walk', who: 'bramble', to: { x: 19, y: 13 }, pace: 44 },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 13 }, pace: 44 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'thunk' },
    { do: 'say', who: 'bramble', text: '{determined}Thirteen.' },
    { do: 'emote', who: 'ves', emote: '...' },
    { do: 'say', who: 'ves', text: '{sly}I\'m not a scale.' },
    { do: 'say', who: 'bramble', text: '{grin}You\'re thirteen. In case.' },
  ],
};

// (27 Nov 2026) THE GLOWING FLATS' "floor far away" banter is folded into the_glowing_flats (theGlowingFlats.js),
// now an optional scene on the shelf's lip.

// THE BELLOWS (optional, 27 Nov 2026: Z on the little smoking cone by the way in, el_bellows 9,22). Bramble puts his
// ear to the ground to listen, and the gully breathes in his ear. Walks keep to x 7-10, rows 21-22 (the adder is at
// row 6, the peatstack at row 8). (draft)
export const BANTER_GULLY_BREATHES = {
  id: 'banter_gully_breathes',
  room: 'el_bellows',
  once: true,
  sees: ['banter_gully_breathes'],
  actors: PAIR(6, 21, 5, 21),
  steps: [
    { do: 'textbox', top: true },
    { do: 'walk', who: 'player', to: { x: 10, y: 21 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 7, y: 21 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 22 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: 'Every so often a long, slow sigh comes up through the floor of the gully.' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: 'Bramble gets down and puts his ear to the ground by the little cone, to listen.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'sound', name: 'whoosh' },
    { do: 'quake', amount: 0.5, seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 21 }, ease: 'out', arc: 6, pace: 60 },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: '{worried}It breathed in my EAR. Is this one asleep too? Like the wood?' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: '{bored}This one\'s breathing.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{scared}...Is that better?' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{sly}Walk softly anyway.' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 22 }, pace: 12 },
  ],
};

// PIM'S HOLLOW (optional, 27 Nov 2026: Z on Pim's tomato, el_pims_hollow 15,4). Bramble looks at the tomato. Only
// with his eyes. Very close. No monsters in the hollow. (draft)
export const BANTER_EYES_COUNT = {
  id: 'banter_eyes_count',
  room: 'el_pims_hollow',
  once: true,
  sees: ['banter_eyes_count'],
  actors: PAIR(8, 5, 7, 5),
  steps: [
    { do: 'walk', who: 'player', to: { x: 16, y: 7 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 14, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', text: 'Bramble stands in front of the tomato with his hands behind his back, and looks at it, very hard.' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'wait', seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', who: 'bramble', text: '{sheepish}I\'m only looking at it. With my eyes.' },
    { do: 'say', who: 'ves', text: '{bored}Eyes count.' },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 6 }, ease: 'out', pace: 50 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{worried}Does it know?' },
    { do: 'say', who: 'ves', text: '{sly}It\'s a plant. It has all the time in the world to remember.' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', text: 'From her doorway, without looking up, Pim says, "It does."' },
    { do: 'act', who: 'bramble', act: 'startle' },
  ],
};

// --- Area 4, the old camps (more) ---

// THE KNIGHT'S RISE, after the helm (draft; made optional 27 Nov 2026): Z on the long hollow where the knight
// slept (25,7, three tiles wide). Bramble lies down in it to see how long it is (much too long), and the ash
// starts to trickle in round him. He is out of it very fast. Walks: Bramble into the middle of the hollow
// (26,7), out again with a hop to (24,8); Ves to (27,8). No monsters in the room.
export const BANTER_EDGE_OF_THE_RISE = {
  id: 'banter_edge_of_the_rise',
  room: 'camps_cairn',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the hollow goes back to its usual words.
  sees: ['banter_edge_of_the_rise'],
  actors: PAIR(27, 8, 26, 7),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 27, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 26, y: 7 }, pace: 34 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: 'Bramble lies down in the long dip in the ash, to see. There is a great deal of it left over at both ends.' },
    { do: 'wait', seconds: 0.8 },
    // The ash starts to come in round him, very gently.
    { do: 'sound', name: 'crumble' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'bramble', text: '{worried}...If I stayed up here, would I get buried too?' },
    { do: 'say', who: 'ves', text: '{smile}Yes. Slowly. Very politely.' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'walk', who: 'bramble', to: { x: 24, y: 8 }, ease: 'out', arc: 8, pace: 70 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: '{shout}THEN I\'M NOT STAYING.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: '{smile}Good. I didn\'t think you would.' },
  ],
};

// THE GOAT'S CRAG, the middle ledge (draft; made optional 27 Nov 2026): Z on the goat's prints at the foot
// of the next climb (22,18). Bramble doesn't like heights; Ves tells him it's a stair; stairs are fine. He
// bounces, looks up at the whole crag (the camera goes up it), and is less fine. Walks: Bramble to (21,19),
// Ves to (23,19). No monsters.
export const BANTER_A_STAIR = {
  id: 'banter_a_stair',
  room: 'camps_goat_crag',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the prints go back to their usual words.
  sees: ['banter_a_stair'],
  actors: PAIR(23, 19, 21, 19),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 23, y: 19 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 21, y: 19 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: '{worried}I don\'t like heights.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}It\'s a step. A big one.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{scared}It\'s a big step, in a row of big steps.' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{smile}That\'s a stair, Bramble.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}Oh! Stairs are fine.' },
    // Then he looks up. All the way up.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 12, y: 5 } },
    { do: 'wait', seconds: 1.4 },
    { do: 'camera' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'bramble', text: '{scared}...That\'s a LOT of stair.' },
    { do: 'say', who: 'ves', text: '{laughing}Up you go.' },
  ],
};

// THE SINGING BOWL, after the bowl has sung (draft; made optional 27 Nov 2026): Z on the singer's seat
// (14,11). Bramble hums the fork's note, very quietly, and the bowl hums it back. Allowed one more, he
// takes an enormous breath and lets go a big low one, and the bowl gives it back to him a great deal
// bigger. Walks: Bramble to (16,11), Ves to (12,11); he ducks.
// No monsters.
export const BANTER_POLITE_BOWL = {
  id: 'banter_polite_bowl',
  room: 'camps_singing_bowl',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the seat goes back to its usual words.
  sees: ['banter_polite_bowl'],
  actors: PAIR(12, 11, 16, 11),
  steps: [
    { do: 'walk', who: 'ves', to: { x: 12, y: 11 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 11 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'sing', notes: [69], step: 2, voices: ['choir'] },
    { do: 'wait', seconds: 1.2 },
    { do: 'sing', notes: [57, 69], step: 0.9, voices: ['choir'] },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', text: 'Bramble hums the fork\'s note, very quietly. Somewhere up the ledges, the bowl hums it back.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}It\'s answering ME.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}It\'s being polite.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}Can I do a different one?' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{smile}...Go on. Just the one.' },
    // An enormous breath. A big low note.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'sing', notes: [45], step: 2.4, voices: ['choir', 'cellos'] },
    { do: 'wait', seconds: 1.6 },
    // And back it comes, all round the ledges, a great deal bigger.
    { do: 'sing', notes: [45, 52, 57, 64, 69], step: 0.35, voices: ['choir', 'cellos'] },
    { do: 'quake', amount: 0.5, seconds: 0.8 },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', who: 'ves', text: '{laughing}...Just the one, I said.' },
    { do: 'act', who: 'bramble', act: 'stand' },
  ],
};
