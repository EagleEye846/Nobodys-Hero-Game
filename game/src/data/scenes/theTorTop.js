// THE TOR TOP (draft, 24 November 2026; made optional 27 November 2026): Z on the view north from the top of
// the tor (bh_the_tor: the far mountain over the drop, 12-20, 3, from the top's north edge, row 4). The
// mountain, close for the first time. Bramble asks the road, politely, to go somewhere else, and the hills
// breathe out, right on cue. Walks stay on the top: you along row 4 to (16,4), Ves to (15,5), Bramble to
// (17,5); the puffscale is down at the west foot.
export const THE_TOR_TOP = {
  id: 'the_tor_top',
  room: 'bh_the_tor',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" copy of the view goes (`until`).
  sees: ['the_tor_top'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 15, y: 5, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 17, y: 5, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 16, y: 4 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 15, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 16, y: 1 }, ease: 'both' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "From the top of the tor you can see over everything: the black hills going on and on, breathing, and past them, closer than it has ever been, the mountain. Low on its side, where the rock is darkest, a colour that isn't red comes and goes." },
    { do: 'emote', who: 'bramble', emote: 'sweat' },
    { do: 'say', who: 'bramble', text: "{scared}...That's where we're going. Isn't it." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{determined}That's where the road goes." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}Can we ask the road to go somewhere else?" },
    { do: 'say', who: 'ves', text: "{smile}Ask it nicely. See what it says." },
    // He does.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: "{shout}EXCUSE ME! ROAD! COULD YOU GO SOMEWHERE ELSE, PLEASE?", shake: true },
    { do: 'wait', seconds: 0.8 },
    { do: 'sound', name: 'hillBreath' },
    { do: 'quake', amount: 0.6, seconds: 1.2 },
    { do: 'wait', seconds: 1 },
    { do: 'say', text: "And all the hills breathe out at once, long and slow, as if somebody very big had been woken up and asked something silly." },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 6 }, fast: true },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 6 }, fast: true, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{bored}...I think that was a no." },
    { do: 'camera', ease: 'both' },
  ],
};
