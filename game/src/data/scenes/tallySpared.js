// QUIRE SPARED (a secret, Chapter 3): you let it count you. It reads out the one
// word you wrote in its book, lets go of the sum it wished for (two present will
// do), and it can finally close. The splinter of the
// Fallen Star in its binding comes loose and drifts into your hand (the
// `star_shard`, for Teasel's forge), and it settles back on its stand to rest.
// The hero never speaks. Every line is a (draft).
// (2026-11-21) Quire is up on its stand now (tally_wakes): `tally` is its
// picture with the stand in it (src/data/art/guardianWakes.js), standing in for
// the bare stand (cast registry_register). The splinter flies out of its chest to
// you, then it sinks back down into its pages and the book shuts (the last
// picture of gw_quire_sink is the shut Register, which the room shows from then on).
export const TALLY_SPARED = {
  // Triggers in rooms name the scene by this id.
  id: 'tally_spared',
  // The room it's made for, used by the Cutscene Maker's map and preview.
  room: 'registry_lair',
  // false: it plays every time you step on its trigger, not just the first time.
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_crutch', x: 16, y: 9, portrait: 'vesper_bare', plays: 'vesper' },
    { id: 'tally', look: 'anim:gw_quire_awake', animation: 'gw_quire_awake', speed: 0.4, x: 19, y: 10, plays: 'registry_register', centered: true },
    { id: 'shard', look: 'prop:gw_shard_blue', x: 19, y: 7.1, hidden: true },
  ],

  steps: [
    // The coda of its song: the count, slowly, and this time the fifth lands.
    { do: 'music', song: 'tallyBattle', section: 'present' },
    // (2026-11-22) You on the flagstones up and left of the dais, Ves at your
    // left: off the dais row, so walking on to the east door afterwards doesn't
    // hop you up the step and leave her below (leaveVesBelow). She takes over
    // from the one following you, wherever that is, so she's walked into place.
    { do: 'walk', who: 'player', to: { x: 17, y: 9 }, wait: false },
    { do: 'walk', who: 'ves', to: { x: 16, y: 9 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'camera', to: { x: 17, y: 9.5 } },
    { do: 'say', who: 'tally', text: 'No-bod-y.\n\n...Nobody. Present.' },
    { do: 'say', text: 'It writes it down, slowly, in the margin, in a hand that keeps trying to be a number. Then it reads it out again, the way you say a word you\'ve just learned.' },
    { do: 'say', who: 'tally', text: 'And the lady.\n\nAnd the lady, with the... leg.' },
    { do: 'say', who: 'ves', text: '{surprised}Me? ...Vesper. With a V.\n\n{bored}Put "present." I\'m not going anywhere. I physically can\'t.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'tally', text: 'Two.\n\nTwo present.' },
    { do: 'say', who: 'tally', text: 'It doesn\'t come out right.\n\n...It doesn\'t have to.' },
    { do: 'sound', name: 'shimmer' },
    { do: 'appear', who: 'shard', instant: true },
    { do: 'walk', who: 'shard', to: { x: 17.4, y: 8.5 }, pace: 30 },
    { do: 'leave', who: 'shard', instant: true },
    { do: 'say', text: 'Something pale slips out of its binding and drifts across the hall into your open hand.' },
    { do: 'give', item: 'star_shard' },
    { do: 'animate', who: 'tally', animation: 'gw_quire_sink', speed: 0.28, once: true },
    { do: 'sound', name: 'equipBook' },
    { do: 'wait', seconds: 4.4 },
    { do: 'camera' },
    { do: 'say', text: 'Quire sinks back down into its pages, very carefully, like a book at the end of a long night, and shuts its great cover. Now and then the cover lifts a little and settles, the way somebody breathes in their sleep.' },
    { do: 'say', text: 'On the lectern it has left something folded: a waistcoat of grey book-cloth, cut from its own binding. Inside the collar, in pencil, in a hand that keeps trying to be a number: PRESENT.' },
    { do: 'give', item: 'binders_waistcoat' },
    // (draft, 23 Nov 2026) The guardian's Notch Charm.
    { do: 'say', text: 'In the waistcoat\'s pocket: the brass clasp from its binding, on a cord, with one notch filed in it like a tick in a margin.' },
    { do: 'give', item: 'notch_quire' },
    { do: 'say', who: 'ves', text: '{thoughtful}...A hundred years of getting the sum wrong, and all it wanted was somebody to say "here."' },
    { do: 'say', who: 'ves', text: '{bored}I\'m not going to be sentimental about a filing cabinet.\n\n{smile}...Leave the door open when we go. In case it wants to count the draught.' },
  ],
};
