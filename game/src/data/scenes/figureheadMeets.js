// FIGUREHEAD MEETS (DRAFT, the superboss): the figurehead's perch (ship_figurehead_perch, the column x 21, rows 6-8, once).
// (2026-11-17, reworked) Her bracket at the bow is empty, and the star-shard sits on its own at the end of the bowsprit (23,7). You take it
// and turn to go, and she comes up out of the sea behind you (art: src/data/art/figureheadWake.js, `rise`, drawn going up through the
// surface by `sink`), back into her place on the bow; her eyes open, her head comes round, her hand turns palm up, and the shard tears out
// of your hand and flies to her. Then the fight: enemy fairweather (song figureheadBattle), spared = figurehead_spared, defeated = figurehead_beaten.
// Actors: `bow` stands in for the empty bow (prop cast figurehead_bow) until she's up, then her full clips (ship and all) take over;
// `shard` stands in for the shard (prop cast wreck_shard). The hero never speaks. Words only for what you can't see.
// The old version (she was there on the bow from the start) is in notes/scene-backup-2026-11-17/.
// (2026-11-22, draft) The shard is her STAR-TIARA now: a little gilt crown with the star set in it, lying on the bowsprit
// (`tiara`, art figurehead_wake_tiara). When she settles back on her bracket the brace on the bowsprit cuffs her open hand.
// The tiara tears out of your hand and flies to her, too high; she RIPS her arm free of the brace (figurehead_wake_rip),
// catches it, tosses it up and it lands on her hair (figurehead_wake_crown). The encounter's light is aimed at her
// (`aim`: the picture is centred on the prop, she stands right of it).
export const FIGUREHEAD_MEETS = {
  id: 'figurehead_meets',
  room: 'ship_figurehead_perch',
  once: true,

  actors: [
    { id: 'bow', look: 'anim:figurehead_wake_empty', animation: 'figurehead_wake_empty', speed: 0.7, x: 24.5, y: 8, plays: 'figurehead_bow', centered: true },
    { id: 'figurehead', look: 'anim:figurehead_wake_rise', animation: 'figurehead_wake_rise', speed: 0.5, x: 24.5, y: 8, plays: 'figurehead', centered: true, hidden: true },
    { id: 'shard', look: 'anim:figurehead_wake_tiara', animation: 'figurehead_wake_tiara', speed: 0.4, x: 23, y: 7, plays: 'wreck_shard', front: true },
    { id: 'ves', look: 'prop:vesper_stand', x: 21, y: 6, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 21, y: 8, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 22, y: 7 }, wait: false },
    { do: 'walk', who: 'ves', to: { x: 21, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 21, y: 8 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 23, y: 6 }, ease: true },
    { do: 'wait', seconds: 1.2 },
    // (Only with the sword: it has hummed all the way here, starPull.js.)
    { do: 'say', wields: 'fallen_star', text: 'At your side, the Fallen Star is not humming. It is ringing, like a struck glass, and it will not stop.' },
    { do: 'say', who: 'bramble', text: '{awed}It\'s just... sitting there.' },
    { do: 'say', who: 'ves', text: '{bored}On a haunted ship. Left lying about. Nothing odd there at all.' },
    { do: 'wait', seconds: 0.6 },
    // You take it.
    { do: 'sound', name: 'shimmer' },
    { do: 'leave', who: 'shard', instant: true },
    { do: 'say', wields: 'fallen_star', text: 'You lift it off the wood: a little gilt tiara, a star set in the front of it. It is warm, and humming a note the sword knows.' },
    { do: 'say', unarmed: 'fallen_star', text: 'You lift it off the wood: a little gilt tiara, a star set in the front of it. It is warm, and humming very faintly.' },
    { do: 'say', who: 'bramble', text: '{grin}That was easy!' },
    { do: 'camera', ease: true },
    // You turn to go.
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'walk', who: 'ves', to: { x: 18, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 8 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 19, y: 7 } },
    // Behind you, the sea comes up.
    { do: 'music' },
    { do: 'sound', name: 'splash' },
    { do: 'quake', amount: 1, seconds: 1.6 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'wait', seconds: 0.5 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 24, y: 6 }, ease: true },
    // She comes up out of the water, slow, into her place on the bow.
    { do: 'sink', who: 'figurehead', depth: 104, line: 8, fade: 70 },
    { do: 'appear', who: 'figurehead', instant: true },
    { do: 'sound', name: 'shipGroan' },
    { do: 'sink', who: 'figurehead', depth: 0, seconds: 4.5 },
    { do: 'stage', haze: 0.5, seconds: 3 },
    { do: 'wait', seconds: 2.2 },
    { do: 'sound', name: 'splash' },
    { do: 'wait', seconds: 2.4 },
    // Up, and back on her bracket: her full picture, ship and all, takes over from the empty bow.
    { do: 'sink', who: 'figurehead', depth: null },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_sleep', speed: 0.7 },
    { do: 'leave', who: 'bow', instant: true },
    { do: 'sound', name: 'thunk' },
    { do: 'quake', amount: 1.4, seconds: 0.35 },
    { do: 'wait', seconds: 1 },
    // Bramble backs up behind Ves; Ves opens the umbrella.
    { do: 'walk', who: 'bramble', to: { x: 17, y: 6 }, pace: 44, wait: false },
    { do: 'animate', who: 'ves', animation: 'ves_open_umbrella', speed: 0.14, once: true },
    { do: 'wait', seconds: 0.6 },
    { do: 'animate', who: 'ves', animation: 'ves_brace', speed: 0.3 },
    { do: 'face', who: 'bramble', dir: 'right' },
    // Her eyes open.
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_eyes', speed: 0.32, once: true },
    { do: 'wait', seconds: 1.6 },
    // Her head jerks round to look at you.
    { do: 'sound', name: 'creak' },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_turn', speed: 0.24, once: true },
    { do: 'wait', seconds: 0.7 },
    { do: 'sound', name: 'thunk' },
    { do: 'act', who: 'bramble', act: 'shiver', wait: false },
    { do: 'wait', seconds: 0.8 },
    // The hand turns over, palm up (cuffed to the brace on the bowsprit), and the tiara tears out of yours and flies
    // to her: too high, over her hand, out of reach.
    { do: 'sound', name: 'creak' },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_hand', speed: 0.38, once: true },
    { do: 'wait', seconds: 0.8 },
    { do: 'appear', who: 'shard', at: { x: 19, y: 7 }, instant: true },
    { do: 'sound', name: 'shimmer' },
    // (A tug back in your hand, away in a curve, a little past, and hanging there.)
    { do: 'walk', who: 'shard', to: { x: 28, y: 3.9 }, pace: 150, ease: 'spring', arc: 10 },
    // She rips her arm free of the bowsprit to catch it: strains, the brace splits, snaps, the arm swings up.
    { do: 'sound', name: 'creak' },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_rip', speed: 0.085, once: true },
    { do: 'quake', amount: 0.6, seconds: 0.5 },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'splinters' },
    { do: 'sound', name: 'clack' },
    { do: 'quake', amount: 1.6, seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'wait', seconds: 0.52 },
    // Caught: tossed up, turning over her head, and down on to her hair.
    { do: 'leave', who: 'shard', instant: true },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_crown', speed: 0.1, once: true },
    { do: 'sound', name: 'shimmer' },
    { do: 'wait', seconds: 0.72 },
    { do: 'sound', name: 'bell' },
    { do: 'stage', flicker: 1.4 },
    { do: 'wait', seconds: 0.6 },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_awake', speed: 0.4 },
    { do: 'wait', seconds: 0.6 },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_laugh', speed: 0.12 },
    { do: 'say', who: 'figurehead', text: 'Oh! A GUEST!' },
    { do: 'say', who: 'figurehead', text: 'And leaving already, dear? With my tiara in your pocket?' },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_awake', speed: 0.4 },
    { do: 'say', who: 'ves', text: '{bored}It was lying about.' },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_laugh', speed: 0.12 },
    { do: 'say', who: 'figurehead', text: 'EVERYTHING is lying about! It\'s a party!' },
    { do: 'say', who: 'bramble', text: '{surprised}She came out of the SEA! And then she pulled her arm off the BOAT!' },
    { do: 'say', who: 'ves', text: '{determined}Both of you. Stay where I can see you.' },
    { do: 'say', who: 'figurehead', text: 'Nobody leaves early, dear. Make a wish! Everyone does!' },
    { do: 'camera', ease: true },
    { do: 'battle', enemy: 'fairweather', who: 'figurehead', aim: [38, -58], still: true, spared: 'figurehead_spared', defeated: 'figurehead_beaten' },
  ],
};
// (draft) 2026-11-14: Ves's and Bramble's lines and moods rewritten (they guess, they don't explain).
// (draft) 2026-11-15: she wakes on stage (new art), narration cut to what can't be seen.
// (draft) 2026-11-17: the shard alone on the bow; she rises from the sea and snatches it back.
