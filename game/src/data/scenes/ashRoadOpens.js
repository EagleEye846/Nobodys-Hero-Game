// ASH ROAD OPENS: the start of Chapter 6 (ash_seabed). The three of them come down the old
// boat-slip, the one with the prow carved in its head, onto the sand the sea left when it went out
// at the end of Chapter 5. The surf is a murmur far behind; to the north-east, the smoke. Bramble
// has Haddock's bell on his belt and won't ring it yet. (The hero never speaks.) No monsters in
// this room. (draft)
// (27 Nov 2026, draft) Animated: Ves steps off the stones beside you; Bramble runs out onto the sand to
// look, hears "it always comes back", and runs back again rather quicker. Walks on the bare sand east of
// the slip (x 6-9, rows 5-8), clear of the boulder (5,7). The trigger is where you arrive (5,5).
export const ASH_ROAD_OPENS = {
  id: 'ash_road_opens',
  room: 'ash_seabed',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 4, y: 5, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 6, y: 6, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'walk', who: 'ves', to: { x: 7, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 6 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: 'The old stones run out at last, and you step off the end of the last one onto bare sand. The sand goes on where the sea used to be: ribbed in long ripples, weed lying flat, out and out to a thin bright line at the edge of the world.' },
    { do: 'say', text: 'Far behind you, the surf. It sounds like somebody talking in another room.' },
    // Bramble goes out onto the sand for a proper look.
    { do: 'walk', who: 'bramble', to: { x: 8, y: 8 }, pace: 40 },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: '{surprised}It\'s just... gone. The whole sea.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}It\'ll be back. Seas always come back. {smile}They\'re like Bramble.' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 6 }, fast: true },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{worried}Not all at once, though. Right?' },
    { do: 'say', who: 'ves', text: '{smile}Then we walk quickly.' },
    { do: 'wait', seconds: 0.6 },
    { do: 'sound', name: 'bell' },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'say', text: 'Something clinks. Bramble has Haddock\'s bell tied to his belt with a bootlace. He puts his hand over it to stop it ringing.' },
    { do: 'say', who: 'ves', text: '{smile}You can ring it, you know.' }, // (draft)
    { do: 'say', who: 'bramble', text: '{determined}Not yet. I\'m saving it for something good.' },
    { do: 'wait', seconds: 0.5 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'To the north-east, low over the land, lies the long smudge of smoke. Nearer, where the sand ends, the ground is grey.' },
    { do: 'walk', who: 'ves', to: { x: 8, y: 5 } },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{determined}Right. The smoke, then. Everyone keep up.' }, // (draft)
    { do: 'act', who: 'bramble', act: 'hop' },
  ],
};
