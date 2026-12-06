// THE QUIET BULB (draft, 23 November 2026; made optional 27 November 2026): near the top of the spire, a round
// room of glass where the wind goes quiet (gh_quiet_bulb). Z on the clear pane (9,3, with a "!" over it) and
// the two come up to the glass with you: the kite, much closer now, with its painted face. Bramble breathes on
// the pane and draws a face of his own in the fog, so the kite has a friend. A breather before the lip;
// nobody has to see it to get on. Walks: Bramble to the pane's west end (8,4), Ves to its east end (12,4).
// No monsters here. The hero never speaks.
export const THE_QUIET_BULB = {
  id: 'the_quiet_bulb',
  room: 'gh_quiet_bulb',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the pane goes back to its usual words.
  sees: ['the_quiet_bulb'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 4, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 8, y: 4, portrait: 'bramble', plays: 'bramble' },
  ],

  // (draft, 2 Dec 2026) Patrick: the kite stood in front of the pane in the room. Now the pane is plain glass, and
  // Z puts your face to it: the view through it fills the screen (the vision bulb_kite, src/overworld/bulbVision.js),
  // like the compass memories. The talk plays over the view; Bramble's breath fogs the glass and he draws his face.
  steps: [
    { do: 'walk', who: 'ves', to: { x: 12, y: 4 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 4 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'shimmer' },
    { do: 'vision', name: 'bulb_kite', mood: 'calm', fade: 1.2 },
    { do: 'wait', seconds: 2.6 },
    { do: 'say', text: 'The roar of the wind goes quiet in here. You can hear yourselves breathe.\n\nThrough the clear glass: the sky. And in it, close now, riding the hot wind, a kite.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'bramble', text: "{awed}...It's got a face." },
    { do: 'say', who: 'ves', text: '{smile}...It has.' },
    { do: 'wait', seconds: 0.4 },
    // He breathes on the pane, and draws in the fog.
    { do: 'sound', name: 'whoosh' },
    { do: 'vision', name: 'bulb_kite', mood: 'fog' },
    { do: 'wait', seconds: 3 },
    { do: 'say', who: 'bramble', text: "{grin}There. Now it's got a friend." },
    { do: 'say', who: 'ves', text: "{bored}Yours hasn't got a nose." },
    { do: 'say', who: 'bramble', text: "{thinking}...Neither's the kite's." },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'ves', text: '{laughing}...Fine. Friends, then.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'vision' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'bramble', act: 'hop' },
  ],
};

// (draft, 2 Dec 2026) Every Z on the pane after that: just the look through the glass, the kite out there.
export const BULB_LOOK = {
  id: 'bulb_look',
  room: 'gh_quiet_bulb',

  steps: [
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'vision', name: 'bulb_kite', mood: 'calm', fade: 0.8 },
    { do: 'wait', seconds: 1.6 },
    { do: 'say', text: 'Through the clear glass: the sky over the smoke, and riding the wind in it, the kite.' },
    { do: 'wait', seconds: 0.6 },
    { do: 'vision' },
  ],
};
