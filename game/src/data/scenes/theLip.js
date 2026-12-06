// THE LIP (draft, 23 November 2026): out on top of the glass spire for the first time (gh_spire_lip, the trigger
// at row 17, x 6-23, once). Sky, for the first time since the sea, and in it the kite. Ves guesses you'd want a
// string; with Gran-gran's reel in the pack (kite_reel), Bramble says so. The fight waits for the bows as
// well (highflyer_meets, row 15). Walks keep to x 12-16, rows 15-20 (with the reel and the bows, highflyer_meets plays straight after).
export const THE_LIP = {
  id: 'the_lip',
  room: 'gh_spire_lip',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 13, y: 20, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 15, y: 20, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 14, y: 15 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 12, y: 15 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 15 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'The top of the spire: a ring of glass round a hole that goes all the way down to the fire. The wind comes up out of it so hard it lifts your hair.' },
    // (27 Nov 2026) Bramble leans out over the hole to look down it, and wishes he hadn't.
    { do: 'act', who: 'ves', act: 'shiver', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 14 }, pace: 24 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 15 }, ease: 'back', pace: 50 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 14, y: 4 } },
    { do: 'wait', seconds: 1 },
    { do: 'say', text: "Over the smoke, for the first time since the sea, there's sky. And in it, riding the hot wind, tugging at a string nobody holds, the kite." },
    { do: 'camera', to: { x: 14, y: 13 } },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}THERE! It's got a FACE!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}It's a kite, Bramble." },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{awed}Painted on, though. Somebody painted it a face.' },
    { do: 'say', wields: 'fallen_star', text: 'The Fallen Star rings at your side. Up there, where the kite\'s sticks cross, something rings back.' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: "{thinking}It's much too high. You'd want a very long string." },
    { do: 'say', who: 'bramble', has: 'kite_reel', text: "{grin}We've GOT a string! Midge's! ...She said it'd want its bows, though." },
    { do: 'camera' },
  ],
};
