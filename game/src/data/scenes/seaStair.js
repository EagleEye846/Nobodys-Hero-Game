// THE SEA STAIR (draft, 22 November 2026): how Chapter 5 hands on to Chapter 6. After the credits you're back
// on Saltcombe's quay, come up the slip from the boat, and the town is out in the sun. At the east end of the quay
// rail there has always been an old iron gate, rusted shut, with a sun cast in it where a lock should be, and
// steps going down under it into the harbour (qs_sea_gate, src/data/art/seaStair.js). With the sea gone out it
// finally gives when Bramble shoulders it (no Nova, 23 Nov 2026), and the sun picks out a line of old stones
// under the shallows: the way out to the smoke.
// Then you play on in Chapter 5 for as long as you like (the ghost ship, Orla's forge, Haddock's shed), and
// stepping up to the open gate asks if you're going; if you are, the town sees you off and you walk out.
//
//   the_sea_stair_opens     once, the first step on the quay's boards after the_tide_held (the end of Chapter 5
//                           lands you on the slip head at (26,12), so it plays straight away). The two kids
//                           run over and stay out afterwards, the otter girl by the gate (saltcombeQuay.js: their `after` copies).
//   saltcombe_sees_you_off  every time you step up to the open gate (29..30, row 12): Ves asks. "Set out": the
//                           clerk and the innkeeper come out (Wrasse, Orla and the cockle crab down the hill stair), goodbyes, the harbour bell, and the three of you
//                           walk down through the gate and out along the stones; then Chapter 6's card, and the
//                           bare seabed. "Not yet": you step back. (It replaced the chart in the harbour office.)
//
// The quay has no monsters and nobody strolling, so nothing crosses these walks. The walkers use their own
// sprites with walking frames cut from them (seaStair.js qs_folk_*_walk). The hero never speaks.

// --- 1. The gate opens -------------------------------------------------------------------------------------
export const THE_SEA_STAIR_OPENS = {
  id: 'the_sea_stair_opens',
  room: 'saltcombe_quay',
  once: true,

  actors: [
    // The gate itself (the room's prop, cast 'sea_gate'): this actor plays it while it wakes.
    { id: 'gate', look: 'prop:qs_sea_gate', x: 29, y: 13, plays: 'sea_gate', centered: true },
    // The stones out under the water, dark till the light finds them.
    { id: 'road', look: 'anim:qs_road_wake', x: 29.5, y: 21, flat: true, hidden: true },
    { id: 'tansy', look: 'prop:cf_tansy', x: 29, y: 8, portrait: 'tansy', plays: 'tansy', animation: 'cf_tansy', speed: 0.45 },
    { id: 'pup', look: 'prop:cf_kid_pup', x: 17, y: 10, plays: 'quay_pup', animation: 'cf_kid_pup', speed: 0.3 },
    { id: 'otter', look: 'prop:cf_kid_otter', x: 19, y: 9, plays: 'quay_otter', animation: 'cf_kid_otter', speed: 0.32 },
    { id: 'ves', look: 'prop:vesper_stand', x: 25, y: 12, portrait: 'vesper', plays: 'vesper', ahead: true },
    { id: 'bramble', look: 'prop:bramble_stand', x: 27, y: 12, portrait: 'bramble', plays: 'bramble', ahead: true },
  ],

  steps: [
    // In the dark, everyone to the head of the slip (wherever you stepped on), then the morning comes up.
    { do: 'stage', dim: 1 },
    // (draft) "Out on its quay in the sun", "in broad daylight": morning, whatever the clock said (daylight.js).
    { do: 'time', of: 0.1 },
    { do: 'walk', who: 'player', to: { x: 26, y: 12 }, pace: 4000 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 25, y: 10 } },
    { do: 'wait', seconds: 0.6 },
    { do: 'stage', dim: 0, seconds: 2.6 },
    { do: 'wait', seconds: 2.4 },
    { do: 'say', text: 'Saltcombe is out on its quay in the sun. Doors propped open, washing on the rails, and everybody looking out at the sea, or at where it went.' },
    { do: 'face', who: 'tansy', dir: 'left' },
    { do: 'say', who: 'tansy', text: '{smug}There they are. I left the lamps lit for you.\n\n{huffy}In broad daylight. Habit.' },

    // The two kids come running.
    { do: 'act', who: 'otter', act: 'startle', wait: false },
    { do: 'wait', seconds: 0.4 },
    { do: 'animate', who: 'pup', animation: 'qs_folk_pup_walk', speed: 0.07 },
    { do: 'animate', who: 'otter', animation: 'qs_folk_otter_walk', speed: 0.07 },
    // (The pup along row 10 to just short of the harbour bell (22..23, row 11); the otter girl along row 9, past the
    // other otter kid (24,10), and down.)
    { do: 'walk', who: 'pup', to: { x: 21, y: 10 }, pace: 50, keep: true, wait: false },
    { do: 'walk', who: 'otter', to: { x: 25, y: 9 }, pace: 60, keep: true },
    { do: 'animate', who: 'pup', animation: 'cf_kid_pup', speed: 0.3 },
    { do: 'walk', who: 'otter', to: { x: 26, y: 10 }, pace: 60, keep: true },
    { do: 'animate', who: 'otter', animation: 'cf_kid_otter', speed: 0.32 },
    { do: 'face', who: 'bramble', at: 'otter' },
    { do: 'say', who: 'otter', text: '{plain}The otter girl in the yellow raincoat skids to a stop in front of Bramble.\n\n"Did you SEE? The whole sea went out. You can see the BOTTOM."' },
    { do: 'act', who: 'bramble', act: 'bounce', wait: false },
    { do: 'say', who: 'bramble', text: '{glee}We SAW it! We were right in it! It went past my EARS!' },

    // The gate, at the end of the quay.
    { do: 'camera', to: { x: 29.5, y: 12 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'At the end of the quay, the old gate in the rail is shut, the way it always is. Below it the steps go down into the harbour, and on, further than anyone has ever seen them go.' },
    { do: 'say', who: 'tansy', text: '{huffy}Never been opened. Not in my time, not in my mum\'s. There\'s no key. There\'s never been a key.' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'hop', wait: false },
    { do: 'say', who: 'bramble', text: '{surprised}It\'s got a SUN on it! Where the lock goes!' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}It\'s one lump of rust, Bramble. The sea\'s been sitting on it for a hundred years.' },
    { do: 'say', who: 'bramble', text: '{thinking}...The sea\'s not sitting on it NOW.' },
    { do: 'say', who: 'bramble', text: '{determined}Stand back.' },
    { do: 'face', who: 'ves', at: 'player' },
    { do: 'say', who: 'ves', text: '{smile}Oh, this\'ll be good.' },

    // (23 November 2026, Patrick: no Nova here, it didn't make sense. The sea held it shut; with the sea gone,
    // Bramble shoulders it and it gives.) Bramble backs off along the rail, then charges the gate.
    { do: 'walk', who: 'player', to: { x: 26, y: 11 } },
    { do: 'walk', who: 'bramble', to: { x: 25, y: 12 } },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.5 },
    { do: 'walk', who: 'bramble', to: { x: 28.4, y: 12 }, pace: 160 },
    { do: 'sound', name: 'doorGate' },
    { do: 'quake', amount: 0.5, seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'wait', seconds: 0.6 },
    // A beat of nothing. Then the rust gives all at once, and the leaves bang back against the posts.
    { do: 'sound', name: 'crumble' },
    { do: 'animate', who: 'gate', animation: 'qs_gate_wake', speed: 0.12, once: true },
    { do: 'wait', seconds: 0.7 },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 0.3, seconds: 0.3 },
    { do: 'wait', seconds: 0.3 },
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'bramble', act: 'bounce', wait: false },
    { do: 'say', who: 'bramble', text: '{glee}I DID it!\n\n{sheepish}...My shoulder did it.' },
    { do: 'walk', who: 'bramble', to: { x: 28, y: 11 } },
    { do: 'walk', who: 'player', to: { x: 29, y: 12 } },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'bramble', at: 'player' },
    // The sun catches the wet stones down the steps and out under the shallows, one after another.
    { do: 'textbox', top: true },
    { do: 'camera', to: { x: 29.5, y: 17 } },
    { do: 'appear', who: 'road', seconds: 0.4 },
    { do: 'animate', who: 'road', animation: 'qs_road_wake', speed: 0.13, once: true },
    { do: 'sound', name: 'shimmer' },
    { do: 'wait', seconds: 1.7 },
    { do: 'animate', who: 'road', animation: 'qs_sea_road', speed: 0.4 },
    { do: 'wait', seconds: 1 },
    { do: 'say', text: 'The steps go down, and on: a line of old flat stones under what\'s left of the water, two abreast, the sun catching them one after another, out across the harbour and past the point, toward the smoke.' },
    { do: 'textbox', top: false },
    { do: 'camera', to: { x: 28, y: 11 } },

    // The town about it.
    { do: 'act', who: 'otter', act: 'hop', wait: false },
    { do: 'act', who: 'pup', act: 'bounce', wait: false },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'tansy', text: '{huffy}A hundred years nobody could shift that. And it wanted a shove.' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', who: 'bramble', text: '{worried}It goes into the SEA. We\'re not walking into the sea.\n\n{scared}...Are we walking into the sea?' },
    { do: 'say', who: 'ves', text: '{smile}What\'s left of it.\n\n{laughing}It\'s waited this long. It can wait while you say your goodbyes.' },
    // (draft, 29 Nov 2026, Patrick: there was no trail left at the end of chapter 5) Ves names the way: north-east,
    // to the smoke. The clerk's page at the send-off says whose way it was.
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: '{thoughtful}North-east. Straight at the smoke.' },
    { do: 'say', who: 'bramble', text: '{thinking}Who builds a path to SMOKE?' },
    { do: 'say', who: 'ves', text: '{thoughtful}Somebody who wanted to go there.\n\n{bored}Before it was smoke, probably.' },

    // The otter girl goes to stand by the gate, and stays there (the pup stays where he is, by the bell).
    // The hero steps back from the gate.
    { do: 'walk', who: 'player', to: { x: 29, y: 11 } },
    { do: 'animate', who: 'otter', animation: 'qs_folk_otter_walk', speed: 0.08 },
    { do: 'walk', who: 'otter', to: { x: 30, y: 10 }, pace: 50, keep: true },
    { do: 'animate', who: 'otter', animation: 'cf_kid_otter', speed: 0.32 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'camera' },
  ],
};

// --- 2. Saltcombe sees you off -------------------------------------------------------------------------------
// The goodbyes and the walk out, played when "Set out" is picked.
const SET_OUT = [
  // Three abreast before the gate, facing the town.
  { do: 'walk', who: 'player', to: { x: 29, y: 12 } },
  { do: 'walk', who: 'ves', to: { x: 28, y: 12 }, wait: false },
  { do: 'walk', who: 'bramble', to: { x: 30, y: 12 } },
  { do: 'face', who: 'player', dir: 'up' },
  { do: 'face', who: 'ves', dir: 'up' },
  { do: 'face', who: 'bramble', dir: 'up' },
  // The clerk and the innkeeper come out of their doors (off to the west, out of the picture at first) and
  // make their way along the quay while the others say their piece: he hurries, the innkeeper doesn't.
  { do: 'appear', who: 'clerk', seconds: 0.4 },
  { do: 'appear', who: 'rat', seconds: 0.4 },
  { do: 'animate', who: 'clerk', animation: 'qs_folk_clerk_walk', speed: 0.06 },
  { do: 'animate', who: 'rat', animation: 'qs_folk_rat_walk', speed: 0.09 },
  { do: 'walk', who: 'clerk', to: { x: 5, y: 9 }, pace: 80, keep: true, wait: false },
  { do: 'walk', who: 'rat', to: { x: 16, y: 8 }, pace: 40, keep: true },
  { do: 'walk', who: 'rat', to: { x: 26, y: 8 }, pace: 40, keep: true, wait: false },
  { do: 'walk', who: 'clerk', to: { x: 28, y: 9 }, pace: 80, keep: true, wait: false },
  { do: 'camera', to: { x: 27, y: 9 } },
  { do: 'face', who: 'tansy', dir: 'down' },
  { do: 'say', who: 'tansy', text: '{smug}Off, then. I\'ll keep the quay lit. You\'ll see it from out there, if you look back.\n\n{huffy}Not that you need to look back. Just. It\'ll be lit.' },
  // (draft, 23 Nov 2026) Haddock, the once.
  { do: 'say', who: 'tansy', text: '{smile}He\'d have rowed you out himself, Haddock. Complaining the whole way.' },
  { do: 'face', who: 'otter', dir: 'down' },
  { do: 'say', who: 'otter', text: '{plain}The otter girl stands up very straight, bucket and all.\n\n"I\'ll do the lightman while you\'re gone," she says. "Somebody has to."' },
  { do: 'act', who: 'pup', act: 'bounce', wait: false },
  { do: 'say', who: 'pup', text: '{plain}The seal pup waves his paper boat over his head, as high as it goes.' },
  { do: 'wait', seconds: 1.6 },
  { do: 'walk', who: 'clerk', to: { x: 28, y: 10 }, pace: 60, keep: true },
  { do: 'animate', who: 'clerk', animation: 'cf_clerk_puffin', speed: 0.5 },
  { do: 'face', who: 'clerk', dir: 'down' },
  { do: 'say', who: 'clerk', text: '{flustered}Wait! Wait. Going OUT, you sign the book.' },
  // (draft, 29 Nov 2026, Patrick: say why they go) The clerk turns back to the one old line in the book (the_launch_ledger).
  { do: 'say', text: 'He holds out the ledger and a pencil. Then, before you can sign, he turns the pages back, a long way back, to a page gone soft as cloth, and holds it up.' },
  { do: 'say', text: 'ONE SMALL BOAT. ONE PASSENGER.\nNAME: (left blank)\nBOUND: NORTH-EAST, TOWARD THE SMOKE.' },
  { do: 'say', who: 'clerk', text: '{plain}A hundred years that box has been empty. Same way you\'re going.' },
  { do: 'face', who: 'ves', dir: 'right' },
  { do: 'wait', seconds: 0.8 },
  { do: 'say', who: 'ves', text: '{thoughtful}...Then we\'ll go and see where he got to.' },
  { do: 'say', text: 'He turns to a clean page. You sign. Under VESSEL he writes ON FOOT, and under PURPOSE, after some thought, SAME WAY.' },
  { do: 'say', who: 'clerk', text: '{smile}I\'ll leave it open till you\'re back in. That\'s the rule.' },
  { do: 'animate', who: 'rat', animation: 'cf_rat_innkeeper', speed: 0.5 },
  { do: 'face', who: 'rat', dir: 'down' },
  { do: 'say', who: 'rat', text: '{smile}Soup\'ll be on when you\'re back, love. Same soup.\n\n{wry}More put in.' },
  // (draft, 23 Nov 2026) Down the hill stair from the market (33..35, rows 0..5): Mrs Wrasse first, then Orla,
  // then the cockle crab, each down her own column of the stair and across to her own spot east of Tansy, so
  // nobody's path crosses anybody else's (Wrasse 32,9; Orla 33,10; the crab 32,11).
  { do: 'camera', to: { x: 30, y: 8 } },
  { do: 'appear', who: 'wrasse', seconds: 0.4 },
  { do: 'appear', who: 'orla', seconds: 0.4 },
  { do: 'appear', who: 'cockle', seconds: 0.4 },
  { do: 'animate', who: 'wrasse', animation: 'qs_folk_wrasse_walk', speed: 0.08 },
  { do: 'animate', who: 'orla', animation: 'qs_folk_orla_walk', speed: 0.1 },
  { do: 'animate', who: 'cockle', animation: 'qs_folk_cockle_walk', speed: 0.06 },
  { do: 'walk', who: 'wrasse', to: { x: 33, y: 9 }, pace: 50, keep: true, wait: false },
  { do: 'wait', seconds: 0.5 },
  { do: 'walk', who: 'orla', to: { x: 34, y: 10 }, pace: 50, keep: true, wait: false },
  { do: 'wait', seconds: 0.5 },
  { do: 'walk', who: 'cockle', to: { x: 35, y: 11 }, pace: 55, keep: true },
  { do: 'walk', who: 'wrasse', to: { x: 32, y: 9 }, pace: 50, keep: true, wait: false },
  { do: 'walk', who: 'orla', to: { x: 33, y: 10 }, pace: 50, keep: true, wait: false },
  { do: 'walk', who: 'cockle', to: { x: 32, y: 11 }, pace: 55, keep: true },
  { do: 'wait', seconds: 0.3 },
  { do: 'animate', who: 'wrasse', animation: 'cf_wrasse', speed: 0.45 },
  { do: 'animate', who: 'orla', animation: 'cf_orla', speed: 0.5 },
  { do: 'animate', who: 'cockle', animation: 'cf_crab_cockle', speed: 0.5 },
  { do: 'face', who: 'wrasse', dir: 'down' },
  { do: 'face', who: 'orla', dir: 'down' },
  { do: 'face', who: 'cockle', dir: 'left' },
  { do: 'say', text: 'Down the hill stair from the market come Mrs Wrasse in her spectacles, the cockle crab with a paper parcel, and Orla, her boots still wet from walking over from the Isles on the sand.' },
  { do: 'say', who: 'wrasse', text: '{sharp}You were going to go without a word. I saw you from the window.\n\n{smile}Coats done up. Good. You\'ll do.' },
  { do: 'face', who: 'bramble', at: 'cockle' },
  { do: 'say', who: 'cockle', text: '{plain}The cockle crab presses the warm parcel into Bramble\'s arms.' },
  { do: 'say', who: 'cockle', text: '{cheery}For the walk. It\'s for sharing.\n\n{worried}...It\'s for sharing a LITTLE.' },
  { do: 'act', who: 'bramble', act: 'hop', wait: false },
  { do: 'say', who: 'orla', wields: 'fallen_star', text: '{gruff}Walked across. On the bottom of the sea. Boots are ruined.\n\n{soft}Mind that blade. Whoever works it next had better be gentle with it.' },
  // (draft) Without the Fallen Star.
  { do: 'say', who: 'orla', unarmed: 'fallen_star', text: '{gruff}Walked across. On the bottom of the sea. Boots are ruined.\n\n{soft}Mind how you go. All three of you.' },
  { do: 'face', who: 'bramble', dir: 'up' },
  { do: 'act', who: 'bramble', act: 'bounce', wait: false },
  { do: 'say', who: 'bramble', text: '{glee}BYE! BYE, MRS TANSY! BYE, SOUP! BYE, BOOK! BYE, CHOWDER!' },
  { do: 'say', who: 'ves', text: '{smile}Bramble. They can hear you in the smoke.' },
  { do: 'say', who: 'ves', text: '{smile}Right. Try not to flood while we\'re gone.' },
  // The bell the town rings for a boat going out.
  { do: 'sound', name: 'bell' },
  { do: 'say', text: 'Somebody rings the harbour bell, the way they do for a boat going out.' },
  { do: 'sound', name: 'bell' },
  // Down through the gate and out along the stones, single file, the camera going with you.
  { do: 'face', who: 'player', dir: 'down' },
  { do: 'face', who: 'ves', dir: 'down' },
  { do: 'face', who: 'bramble', dir: 'down' },
  { do: 'camera' },
  { do: 'walk', who: 'player', to: { x: 29, y: 21 }, pace: 34, wait: false },
  { do: 'wait', seconds: 0.5 },
  { do: 'walk', who: 'ves', to: { x: 29, y: 12 }, pace: 34 },
  { do: 'walk', who: 'ves', to: { x: 29, y: 20 }, pace: 34, wait: false },
  { do: 'act', who: 'otter', act: 'hop', wait: false },
  { do: 'act', who: 'tansy', act: 'nod', wait: false },
  { do: 'act', who: 'orla', act: 'nod', wait: false },
  { do: 'act', who: 'cockle', act: 'hop', wait: false },
  { do: 'wait', seconds: 0.3 },
  { do: 'face', who: 'bramble', dir: 'up' },
  { do: 'act', who: 'bramble', act: 'bounce', wait: false },
  { do: 'wait', seconds: 0.6 },
  { do: 'face', who: 'bramble', dir: 'down' },
  { do: 'walk', who: 'bramble', to: { x: 30, y: 20 }, pace: 38, wait: false },
  { do: 'wait', seconds: 1.6 },
  { do: 'stage', dim: 1, seconds: 2.4 },
  { do: 'wait', seconds: 2.6 },
  // On to Chapter 6: its card, then the bare seabed under the old slip.
  { do: 'end_chapter', chapter: 5, card: 'chapter_start_ash.txt', room: 'ash_seabed', spawn: { x: 5, y: 5 } },
];

export const SALTCOMBE_SEES_YOU_OFF = {
  id: 'saltcombe_sees_you_off',
  room: 'saltcombe_quay',
  // Every time you step up to the gate (you can say "Not yet").
  once: false,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 28, y: 12, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 30, y: 12, portrait: 'bramble', plays: 'bramble' },
    { id: 'tansy', look: 'prop:cf_tansy', x: 29, y: 8, portrait: 'tansy', plays: 'tansy', animation: 'cf_tansy', speed: 0.45 },
    { id: 'pup', look: 'prop:cf_kid_pup', x: 21, y: 10, plays: 'quay_pup', animation: 'cf_kid_pup', speed: 0.3 },
    { id: 'otter', look: 'prop:cf_kid_otter', x: 30, y: 10, plays: 'quay_otter', animation: 'cf_kid_otter', speed: 0.32 },
    // Out of their doors: the harbour office (5,5) and the Drowned Rat (15..16,5).
    { id: 'clerk', look: 'prop:cf_clerk_puffin', x: 5, y: 6, portrait: 'harbour_clerk', hidden: true },
    { id: 'rat', look: 'prop:cf_rat_innkeeper', x: 16, y: 6, portrait: 'rat_innkeeper', hidden: true },
    // (draft, 23 Nov 2026) Down the hill stair from the market: the chandler, the smith and the cockle crab.
    { id: 'wrasse', look: 'prop:cf_wrasse', x: 33, y: 3, portrait: 'wrasse', hidden: true },
    { id: 'orla', look: 'prop:cf_orla', x: 34, y: 2, portrait: 'orla', hidden: true },
    { id: 'cockle', look: 'prop:cf_crab_cockle', x: 35, y: 2, portrait: 'cockle', hidden: true },
  ],

  steps: [
    { do: 'face', who: 'ves', at: 'player' },
    {
      do: 'choose',
      who: 'ves',
      question: '{smile}That it, then? Off we go?',
      options: [
        { text: 'Set out', then: SET_OUT },
        { text: 'Not yet', cancel: true, then: [{ do: 'walk', who: 'player', to: { x: 29, y: 11 } }, { do: 'face', who: 'player', dir: 'up' }] },
      ],
    },
  ],
};
