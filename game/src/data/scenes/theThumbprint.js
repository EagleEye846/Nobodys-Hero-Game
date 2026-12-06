// THE THUMBPRINT (draft, 24 November 2026; made optional 27 November 2026): Z on the small pot set apart at the
// end of the drying sheds' low shelf (kw_drying_sheds, the rack at 17,13). A child's thumbprint pressed into its
// side. Somebody's first pot. Bramble holds his own thumb up to it. Walks keep to x 15-18, rows 9-12 (the
// brickbat is at x 26-32).
export const THE_THUMBPRINT = {
  id: 'the_thumbprint',
  room: 'kw_drying_sheds',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the pot's Z goes back to its own words.
  sees: ['the_thumbprint'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 13, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 13, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 16, y: 10 }, pace: 44 },
    { do: 'walk', who: 'ves', to: { x: 15, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', text: "One pot is set apart from the rest at the end of the low shelf: small, lopsided, a bit too thick at the bottom." },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: "{surprised}Ves. Look. There's a thumb in it." },
    { do: 'say', text: "Pressed into its side, plain as the day it was made: a thumbprint. A small one." },
    { do: 'walk', who: 'ves', to: { x: 17, y: 11 }, pace: 40 },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'say', who: 'ves', text: "{smile}Somebody's first pot. They put their mark on it so nobody would sell it." },
    // He holds his own thumb up beside it, to see.
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: "Bramble holds his own thumb up beside the print, to measure. His is bigger. Quite a lot bigger." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}...I made a pot once. Mum used it for the pegs." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{laughing}Then it's in use. That's better than a shelf." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{grin}It's a REALLY good peg pot." },
  ],
};
