// THE OLD WAY (draft, 24 November 2026): fp_lost_level, played when the wedge against the seam door has
// burned (`switchScene`, flintPits.js). The door (36-37, 11) swings, warm air comes through, and the way on is
// open. The two of them stand back from the door (x 32-33); the knapper and fug are far west (x 2-21).
export const THE_OLD_WAY = {
  id: 'the_old_way',
  room: 'fp_lost_level',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 32, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 33, y: 12, portrait: 'bramble', plays: 'bramble' },
  ],

  // (draft, 29 Nov 2026) Given movement: the camera goes to the door as it swings, the warm air comes through
  // (a gust), Bramble leans into it and pokes his head round the door (35,11) and hops back. Same words.
  steps: [
    { do: 'sound', name: 'creak' },
    { do: 'camera', to: { x: 36, y: 11 }, ease: 'both' },
    { do: 'say', text: "With nothing to hold it, the seam door creaks back on its hinges, slowly, into the dark. A breath of air comes through. Warm air." },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'sound', name: 'zephyr' },
    { do: 'gust', strength: 0.45 },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: "{surprised}Wind! Down here!" },
    { do: 'camera', ease: 'both' },
    // (27 Nov 2026) He steps up to the door into it (34,12); Ves follows to (33,11).
    { do: 'walk', who: 'bramble', to: { x: 34, y: 12 }, pace: 40 },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: "{surprised}...It smells hot." },
    // He sticks his head round the door, and comes straight back out.
    { do: 'walk', who: 'bramble', to: { x: 35, y: 11 }, pace: 26 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'wait', seconds: 0.5 },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 34, y: 12 }, ease: 'back', arc: 3, pace: 36 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{determined}That's the way out. Come on." },
    { do: 'walk', who: 'ves', to: { x: 33, y: 11 }, pace: 44 },
  ],
};
