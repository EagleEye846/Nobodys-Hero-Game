// QUIRE BEATEN (a secret, Chapter 3): the Register comes apart, every page of
// it, all its figures spilling out of it across the hall, and the wish it made
// on the star (that the count would come out right) breaks with it: its first
// page comes down last, with the wish on it. The splinter of the
// Fallen Star falls out of its binding onto the flagstones; you pick it up (the
// `star_shard`). What's left is a heap of paper on the stand. The hero never
// speaks. Every line is a (draft).
// (2026-11-21) Quire is up on its stand now (it stood up out of the open
// Register in tally_wakes): `tally` is its picture with the stand in it
// (src/data/art/guardianWakes.js), standing in for the bare stand (cast
// registry_register); when it goes, `ruin` is the stand heaped with grey paper,
// which is what the room shows from then on.
export const TALLY_BEATEN = {
  // Triggers in rooms name the scene by this id.
  id: 'tally_beaten',
  // The room it's made for, used by the Cutscene Maker's map and preview.
  room: 'registry_lair',
  // false: it plays every time you step on its trigger, not just the first time.
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_crutch', x: 16, y: 9, portrait: 'vesper_bare', plays: 'vesper' },
    { id: 'tally', look: 'anim:gw_quire_awake', animation: 'gw_quire_awake', speed: 0.4, x: 19, y: 10, plays: 'registry_register', centered: true },
    { id: 'ruin', look: 'prop:gw_lectern_ruin', x: 19, y: 10, hidden: true },
    { id: 'shard', look: 'prop:gw_shard_blue', x: 19, y: 7.1, hidden: true },
  ],

  steps: [
    { do: 'music', song: null },
    // (2026-11-22) You on the flagstones up and left of the dais, Ves at your
    // left: off the dais row, so walking on to the east door afterwards doesn't
    // hop you up the step and leave her below (leaveVesBelow). She takes over
    // from the one following you, wherever that is, so she's walked into place.
    { do: 'walk', who: 'player', to: { x: 17, y: 9 }, wait: false },
    { do: 'walk', who: 'ves', to: { x: 16, y: 9 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'camera', to: { x: 17, y: 9.5 } },
    { do: 'say', who: 'tally', text: 'It was... it was seven thousand.\n\nIt was... I had them all...' },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 1.2, seconds: 0.8 },
    { do: 'sound', name: 'equipBook' },
    { do: 'appear', who: 'ruin', instant: true },
    { do: 'leave', who: 'tally', seconds: 1.2 },
    { do: 'stage', haze: 0.5, seconds: 1.5 },
    { do: 'say', text: 'Quire goes up in a gust of loose pages, all its figures spilling out of it, ink and old paper going every way across the hall at once. Nothing on any of them adds up.' },
    { do: 'say', text: 'The last page to come down is the first one. WELCOME, in a big round hand, and under it, in a small cramped one, a single line: LET THE COUNT COME OUT RIGHT.\n\nThe ink has gone grey.' },
    { do: 'wait', seconds: 0.6 },
    { do: 'sound', name: 'shimmer' },
    { do: 'appear', who: 'shard', instant: true },
    { do: 'toss', who: 'shard', to: { x: 17, y: 10 }, height: 18, bounces: 2 },
    { do: 'say', wields: 'fallen_star', text: 'Something pale falls out of the binding and rings on the flagstones, still humming at the sword. You pick it up.' },
    { do: 'say', unarmed: 'fallen_star', text: 'Something pale falls out of the binding and rings on the flagstones, still humming. You pick it up.' },
    { do: 'leave', who: 'shard', instant: true },
    { do: 'give', item: 'star_shard' },
    { do: 'stage', haze: 0, seconds: 2 },
    { do: 'camera' },
    { do: 'say', text: 'A strip of its binding has come away with the shard: grey book-cloth, ruled in faint lines, and just the size for a waistcoat. Nobody else is going to use it.' },
    { do: 'give', item: 'binders_waistcoat' },
    // (draft, 23 Nov 2026) The guardian's Notch Charm.
    { do: 'say', text: 'Caught in the torn binding is its brass clasp, on a scrap of cord, with one notch filed in it like a tick in a margin.' },
    { do: 'give', item: 'notch_quire' },
    { do: 'say', who: 'ves', text: '{bored}Well. It wanted to count us in, and now it doesn\'t have to count anything.' },
    { do: 'say', who: 'ves', text: '{thoughtful}...That one was only ever going to get the number wrong, wasn\'t it. I don\'t love it.' },
    { do: 'say', who: 'ves', text: '{determined}We got the shard. Teasel will know what to do with it. Let\'s go before the paper settles. I hate paper.' },
  ],
};
