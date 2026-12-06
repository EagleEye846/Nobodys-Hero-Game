// MEADOW SHOOT (draft, 23 November 2026; made optional 27 November 2026): Z on the green shoot in the grey
// meadow (aw_grey_meadow, 23,10, with a "!" over it). One green shoot on its own in the ash. The wind gets up;
// Bramble heaps ash over the shoot on the windward side, so the wind won't get it, and pats it down (after
// this, the prop is the little mound he made: shoot_covered). Then the wind blows the top of his little roof
// straight into his face. Walks: Bramble to the shoot's east side (24,10), Ves to (22,11). The monsters keep
// east of x 25. Nobody has to see it to get on. The hero never speaks.
export const MEADOW_SHOOT = {
  id: 'meadow_shoot',
  room: 'aw_grey_meadow',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the shoot becomes the mound (`after`).
  sees: ['meadow_shoot'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 22, y: 11, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 24, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 22, y: 11 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 24, y: 10 }, fast: true, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', at: { x: 23, y: 10 } },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: "All through the grey, the flowers are coming up where the ash lies thinnest. And here, smaller than any of them, on its own: a single green shoot, as long as your finger." },
    { do: 'say', who: 'bramble', text: "{glee}Ves! It's GREEN! A whole green thing!" },
    { do: 'say', who: 'ves', text: "{smile}I see it." },
    { do: 'wait', seconds: 0.5 },
    // The wind gets up.
    { do: 'sound', name: 'zephyr' },
    { do: 'quake', amount: 0.3, seconds: 0.4 },
    { do: 'act', who: 'ves', act: 'shiver', wait: false },
    { do: 'say', text: "The wind gets up. The ash goes hissing over the meadow, and the shoot bends flat." },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'say', who: 'bramble', text: "{worried}No no no no." },
    // He works fast: scoop, scoop, pat.
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'rustle' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', text: "He scoops up ash in both hands and builds a little wall on the windward side of it, and then, to be sure, a little roof. He pats it down. He sticks a twig in the top so nobody treads on it." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{proud}There. Now the wind can't get it." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}It needs the light, Bramble." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{determined}It can have the light tomorrow. When it's bigger." },
    // One more gust takes the top off his roof, straight into his face.
    { do: 'sound', name: 'zephyr' },
    { do: 'wait', seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', text: "A puff of ash comes off the top of the little roof and goes straight up his nose." },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{laughing}...Fair." },
  ],
};
