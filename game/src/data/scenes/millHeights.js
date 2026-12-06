// MILL HEIGHTS (draft, 23 November 2026): Z on the mill's doorstep (aw_mill_race, the doorstep prop's
// `playScene`). The children's heights pencilled up the door frame, year by year, and right at the
// bottom, PARSNIP, twice, at the same height. Marks read_parsnip_dish (so the Barrow Tortoise's "Say its
// name" works, src/data/enemies/barrow_tortoise.js). After it, the doorstep just has words of its own
// (mill_heights_again). The hero never speaks.
export const MILL_HEIGHTS = {
  id: 'mill_heights',
  room: 'aw_mill_race',
  once: true,
  sees: ['read_parsnip_dish'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 15, y: 11, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 17, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    // (draft, 29 Nov 2026) Animated: Bramble goes up to the frame and reads it from the top down to the
    // step, crouching for the last line; at the end he backs up against the frame to see where he'd come.
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "Up the frame of the mill door, in pencil, are the heights of children: a line, a name and an age, year after year.\n\nROSIE 4. WILL 2. ROSIE 5. WILL 3." },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 10 }, pace: 14 },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', text: "They climb the frame together, Rosie always a hand above. The last two say ROSIE 9 and WILL 7.\n\nThere aren't any after that." },
    { do: 'wait', seconds: 1.2 },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: "Right at the bottom, a hand's width off the step, there's one more line. It says PARSNIP.\n\nAnd beside it, at exactly the same height, in the same hand: PARSNIP AGAIN." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}Who's Parsnip?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: "{smile}Somebody who didn't grow much." },
    // He backs up to the frame, stands as tall as he can, and squints up at where his head comes.
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'wait', seconds: 0.4 },
  ],
};
