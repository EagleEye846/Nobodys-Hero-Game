// THE FLINT CATHEDRAL (draft, 24 November 2026; made optional 27 November 2026): Z on the west wall of
// knapped flint (fp_flint_cathedral, 15,3). A cavern so big the light doesn't reach the walls; where it does,
// flints stare out of the chalk like eyes. Bramble pulls a face at them and a hundred Brambles pull it back.
// Ves has a look too, and approves of what she sees. Walks keep to row 4, x 14-16 (the knapper and fug keep
// to x 18-28, rows 8 and 18).
export const THE_FLINT_CATHEDRAL = {
  id: 'the_flint_cathedral',
  room: 'fp_flint_cathedral',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" copy of the wall goes (`until`).
  sees: ['the_flint_cathedral'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 14, y: 4, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 16, y: 4, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 15, y: 4 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 14, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 5 } },
    { do: 'walk', who: 'ves', to: { x: 14, y: 4 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 4 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 19, y: 3 }, ease: 'both' },
    { do: 'say', text: "The walls go up past where any light can follow. Far overhead, a crack lets down one thread of the day, and everywhere it touches, black flints look out of the chalk. Thousands of them." },
    { do: 'camera', ease: 'both' },
    { do: 'say', who: 'bramble', text: "{scared}Ves. They're all looking at us." },
    { do: 'say', who: 'ves', text: "{bored}They're stones." },
    // He pulls his worst face at them, to show them.
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'say', text: "Bramble pulls his worst face at the wall. In every flint, a little dark Bramble pulls it straight back. A hundred of them." },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 6 }, ease: 'back', pace: 40 },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 6 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', who: 'bramble', text: "{scared}They're ALL DOING IT BACK." },
    // Ves leans in and has a look herself.
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{proud}...Well, mine are all lovely." },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'say', who: 'ves', text: "{smile}Somebody dug all this out with bits of antler, you know. To make walls you can do your hair in." },
  ],
};
