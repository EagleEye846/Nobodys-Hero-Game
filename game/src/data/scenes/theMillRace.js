// THE MILL RACE (draft, 23 November 2026; made optional 27 November 2026): Z on the ripples in the race
// (aw_mill_race, 24,5) and the two come up to the water with you. The first running water since the sea.
// Ves rinses her umbrella; Bramble leans out to wash his face in the clean bit in the middle, goes in, is
// carried off downstream, and Ves fishes him out with the handle of her umbrella. Then he shakes himself
// dry, all over her. (The old wash-your-face banter folded in.) Nobody has to see it to get on.
// Walks: you stand on the bank at (24,6); Ves to (23,6), Bramble to (25,6), then he floats down to (29,5);
// Ves runs round behind you on row 7 to (28,6). No monsters in the room. The hero never speaks.
export const THE_MILL_RACE = {
  id: 'the_mill_race',
  room: 'aw_mill_race',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the ripples go (`until`).
  sees: ['the_mill_race'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 23, y: 6, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 25, y: 6, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music', song: null },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'walk', who: 'ves', to: { x: 23, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 25, y: 6 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "Water.\n\nA stream comes down off the high wood in a stone race, quick and clear, and the ash can't lie on it. It's the only clean thing for miles." },
    { do: 'act', who: 'ves', act: 'crouch' },
    { do: 'sound', name: 'splash' },
    { do: 'say', text: "Ves dips the end of her umbrella in the race. The ash comes off it in a long grey thread and is carried away." },
    { do: 'say', who: 'ves', text: "{smile}...Oh, that's lovely." },
    { do: 'act', who: 'ves', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}It's CLEAN. Look at it!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}Wash your face, then.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}...Is that a hint?' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{sly}It's a fact." },
    // He kneels at the edge and leans out for the clean bit in the middle. A bit further. A bit further.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.7 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'wait', seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    // In he goes.
    { do: 'walk', who: 'bramble', to: { x: 25, y: 5 }, ease: 'in', arc: 7, pace: 60 },
    { do: 'sound', name: 'splash' },
    { do: 'sink', who: 'bramble', depth: 4, line: 6, seconds: 0.25 },
    { do: 'quake', amount: 0.5, seconds: 0.2 },
    { do: 'act', who: 'ves', act: 'startle', wait: false },
    { do: 'wait', seconds: 0.4 },
    // The race takes him, slowly, off down the stream.
    { do: 'walk', who: 'bramble', to: { x: 29, y: 5 }, pace: 14, wait: false },
    { do: 'say', who: 'bramble', text: "{scared}It's COLD! It's GOING! Ves, the water's GOING!", shake: true },
    { do: 'say', who: 'ves', text: '{scared}Then GET OUT of it!' },
    // Ves runs round behind you along the bank.
    { do: 'walk', who: 'ves', to: { x: 23, y: 7 }, fast: true },
    { do: 'walk', who: 'ves', to: { x: 28, y: 7 }, fast: true },
    { do: 'walk', who: 'ves', to: { x: 28, y: 6 }, fast: true },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'clack' },
    { do: 'say', text: 'She hooks him by the collar with the handle of her umbrella, and hauls.' },
    { do: 'sink', who: 'bramble', depth: null },
    { do: 'sound', name: 'splash' },
    { do: 'walk', who: 'bramble', to: { x: 29, y: 6 }, ease: 'out', arc: 9, pace: 50 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'wait', seconds: 0.5 },
    // And then he shakes himself, like a dog. All over her.
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'sound', name: 'splash' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'emote', who: 'ves', emote: 'sweat', wait: false },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{bored}...Thank you, Bramble.' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{grin}Most of the grey came off!' },
    { do: 'say', text: 'It has. Not quite all of it. There is a clean stripe down the middle of his face, about as wide as the race.' },
    { do: 'say', who: 'ves', text: "{laughing}You look like a badger." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'music', song: 'ash' },
  ],
};
