// BEACON ANSWERS (draft, 23 November 2026): the woodwards' beacon at the wood's end, lit (aw_wood_end;
// the trigger round the beacon plays once its switch `beacon` is on: the beacon's `brazier: 'beacon'`).
// Optional: you have to carry an ember all the way up to it. Far back south, over Hearth, a thread of
// smoke goes up thicker. (27 Nov 2026) Animated: the two step back from the blaze, then go to the south edge
// of the rise to look for Hearth (Ves to 21,5, Bramble to 24,5); Bramble jumps and waves at it. The charcur
// keeps below the rise (row 11). The hero never speaks.
export const BEACON_ANSWERS = {
  id: 'beacon_answers',
  room: 'aw_wood_end',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 20, y: 5, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 23, y: 5, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'sound', name: 'flare' },
    { do: 'quake', amount: 0.3, seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'act', who: 'ves', act: 'startle' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "The beacon roars up, high and bright, at the end of the wood. For a hundred years nobody has lit it." },
    // They go to the edge of the rise, to look back the way they came.
    { do: 'walk', who: 'ves', to: { x: 21, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 24, y: 5 }, fast: true },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', text: "Far back south, over the grey, a long way off, where Hearth must be: a thread of smoke goes up thicker, and a spark of light shows at the bottom of it." },
    { do: 'say', text: "Somebody has put more on their fire." },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{glee}They SAW it!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{sly}...Or it's soup time." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'say', who: 'bramble', text: "{determined}They saw it." },
    { do: 'wait', seconds: 0.8 },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{smile}...They saw it." },
  ],
};
