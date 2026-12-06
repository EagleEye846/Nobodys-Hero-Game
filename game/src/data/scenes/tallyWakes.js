// QUIRE WAKES (a secret, Chapter 3): the Registry, the hall at the end of the
// secret way behind the Old Street. (It once wished on the star that the count
// would come out right, and it has been counting ever since.)
// (2026-11-21, restaged like Madam Fairweather's) The great ledger lies OPEN on
// its black stone stand, and on its right-hand page, in plain sight, lies the
// splinter of star. You walk up (from the column past the save crystal) and take
// it, and turn to go. Behind you the pages start turning over by themselves,
// faster, and the book stands up out of them: QUIRE, the Welcome Register, with
// a dark split in its chest where the star was. It counts you. Then the splinter
// tears out of your hand and flies back into its binding, and its spectacles
// light. Then the fight (`tally`, src/data/enemies/tally.js), spared or beaten
// (`tally_spared`, `tally_beaten`).
// Actors: `register` stands in for the open ledger on its stand (the room's prop,
// cast registry_register) until Quire stands up; Quire's pictures have the stand
// in them (src/data/art/guardianWakes.js). `shard` is the splinter in flight.
// Ves is on her crutch; Bramble isn't with you here. The hero never speaks.
// Every line is a (draft). The old version (the book woke as you walked up, and
// the star stayed in it) is in notes/scene-backup-2026-11-21/.
export const TALLY_WAKES = {
  // Triggers in rooms name the scene by this id.
  id: 'tally_wakes',
  // The room it's made for, used by the Cutscene Maker's map and preview.
  room: 'registry_lair',
  // false: it plays every time you step on its trigger, not just the first time.
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_crutch', x: 9, y: 10, portrait: 'vesper_bare', plays: 'vesper' },
    { id: 'register', look: 'anim:gw_register_open', animation: 'gw_register_open', speed: 0.3, x: 19, y: 10, plays: 'registry_register', centered: true },
    { id: 'tally', look: 'anim:gw_quire_rise', animation: 'gw_quire_rise', speed: 0.2, x: 19, y: 10, hidden: true },
    { id: 'shard', look: 'prop:gw_shard_blue', x: 15, y: 10, hidden: true },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 17, y: 10 }, wait: false },
    { do: 'walk', who: 'ves', to: { x: 15, y: 11 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'camera', to: { x: 18, y: 9.5 }, ease: true },
    { do: 'say', text: 'A long hall of shelves, all the way up into the dark. At the heart of it, on a stand of black stone, a ledger the size of a door lies open. Its pages are moving. There isn\'t any wind.' },
    { do: 'say', who: 'ves', text: '{thoughtful}"The Welcome Register." That\'s what it says on the stand. "Kept for the Day. Every name, every night."' },
    { do: 'say', who: 'ves', text: '{bored}A list, then. Everyone who promised to be here when the Hero came, I bet. Counted every night, in case somebody forgot.' }, // (draft)
    { do: 'say', who: 'ves', text: '{sad}...For how long, do you think?' },
    { do: 'wait', seconds: 0.8 },
    { do: 'sound', name: 'shimmer' },
    { do: 'say', wields: 'fallen_star', text: 'At your side, the Fallen Star hums. On the open page, a splinter of thin blue light hums back.' },
    { do: 'say', unarmed: 'fallen_star', text: 'On the open page lies a splinter of thin blue light, humming to itself.' },
    { do: 'say', who: 'ves', text: '{surprised}Left on the page. Like a bookmark.\n\n{sly}A hundred years, and nobody\'s thought to pinch it.' },
    { do: 'say', who: 'ves', text: '{smile}Go on, then. I\'d do it myself, but I\'d have to hop.' },
    // You take it.
    { do: 'sound', name: 'shimmer' },
    { do: 'animate', who: 'register', animation: 'gw_register_bare', speed: 0.7 },
    { do: 'say', wields: 'fallen_star', text: 'You lift it off the page. It is cold, and humming a note the sword knows.' },
    { do: 'say', unarmed: 'fallen_star', text: 'You lift it off the page. It is cold, and humming very faintly.' },
    { do: 'say', who: 'ves', text: '{smile}Well. That was easy.' },
    { do: 'camera', ease: true },
    // You turn to go.
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'walk', who: 'ves', to: { x: 12, y: 11 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 14, y: 10 } },
    // Behind you, the pages start to turn over by themselves.
    { do: 'music', song: null },
    { do: 'sound', name: 'equipBook' },
    { do: 'animate', who: 'register', animation: 'gw_register_riffle', speed: 0.16 },
    { do: 'wait', seconds: 0.9 },
    { do: 'sound', name: 'equipBook' },
    { do: 'animate', who: 'register', animation: 'gw_register_riffle', speed: 0.07 },
    { do: 'act', who: 'ves', act: 'startle', wait: false },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'camera', to: { x: 17, y: 9.5 }, ease: true },
    { do: 'sound', name: 'equipBook' },
    { do: 'wait', seconds: 0.6 },
    // The book stands up out of its own pages.
    { do: 'sound', name: 'creak' },
    { do: 'quake', amount: 1, seconds: 1.4 },
    { do: 'appear', who: 'tally', instant: true },
    { do: 'leave', who: 'register', instant: true },
    { do: 'animate', who: 'tally', animation: 'gw_quire_rise', speed: 0.2, once: true },
    { do: 'stage', haze: 0.4, seconds: 2 },
    { do: 'wait', seconds: 1.2 },
    { do: 'sound', name: 'equipBook' },
    { do: 'wait', seconds: 1.2 },
    { do: 'sound', name: 'equipBook' },
    { do: 'wait', seconds: 1.4 },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 1.4, seconds: 0.35 },
    { do: 'emote', who: 'player', emote: '!' },
    // It counts you: the quill going up and down, at each of you.
    { do: 'animate', who: 'tally', animation: 'gw_quire_count', speed: 0.32 },
    { do: 'say', who: 'tally', text: 'Good morning.\n\nGood MORNING. Please keep to the line.', shake: true },
    { do: 'say', who: 'tally', text: 'One. Two.\n\n...Two. There are two.' },
    { do: 'say', who: 'ves', text: '{scared}...It\'s counting us.' },
    { do: 'say', who: 'tally', text: 'And that is... that is two.\n\nThat isn\'t on the list.' },
    { do: 'say', who: 'tally', text: 'And one OUT. One out of the binding, that was in.\n\nThat won\'t balance.' },
    // The splinter tears out of your hand and flies back into its chest.
    { do: 'appear', who: 'shard', at: { x: 14.4, y: 9.5 }, instant: true },
    { do: 'sound', name: 'shimmer' },
    // (A tug back in your hand, then away, in a curve, faster and faster.)
    { do: 'walk', who: 'shard', to: { x: 19, y: 7.1 }, pace: 150, ease: 'back', arc: 9 },
    { do: 'leave', who: 'shard', instant: true },
    { do: 'sound', name: 'bell' },
    { do: 'stage', flicker: 1.2 },
    { do: 'animate', who: 'tally', animation: 'gw_quire_take', speed: 0.16, once: true },
    { do: 'wait', seconds: 1 },
    { do: 'animate', who: 'tally', animation: 'gw_quire_awake', speed: 0.25 },
    { do: 'say', who: 'tally', text: 'In. Back in. All present.' },
    { do: 'say', who: 'ves', text: '{surprised}Oh, it wants it back.\n\n{bored}Of course it does.' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'tally', text: 'Seven thousand, four hundred and... no. From the top.\n\nAll present, all present, all present. And... you.\n\nYou are not on the list.' },
    { do: 'say', who: 'ves', text: '{determined}We\'re not on anybody\'s list. We\'ve noticed.' },
    { do: 'say', who: 'tally', text: 'That won\'t do. That won\'t do at all.\n\nIt has to come out right. I shall have to count you in.' },
    { do: 'say', who: 'ves', text: '{scared}...I don\'t like how it said "in."' },
    { do: 'camera', ease: true },
    // (`still`: its picture has the stand in it, so it doesn't lunge at you.)
    { do: 'battle', enemy: 'tally', who: 'tally', still: true, spared: 'tally_spared', defeated: 'tally_beaten' },
  ],
};
// (draft) 2026-11-21: restaged: the splinter lies on the open page, you take it, the book stands up behind you and takes it back.
