// BRAMBLE'S RAGS: the waystation (ash_waystation, the trigger at x 6), once you carry all five red rags he
// took off the little spare cairns along the road (the Tideline, the Buried Road, the Cinder Field, the
// Black Orchard, the Open Flats: all optional). He ties them into a pennant on the bootlace that holds
// Haddock's bell to his belt, and gives you a biscuit for helping. No monsters in this room. (draft)
// (27 Nov 2026, draft) Animated: Bramble steps out on the road in front of you (8,7) to lay the rags out,
// then runs a lap round you (9,6), (9,9), (4,9), (4,6) so the pennant streams out behind him; Ves comes
// up (7,6) to straighten a rag. Open road and ash either side of the trigger band (x 6, rows 3-12).
export const BRAMBLE_RAGS = {
  id: 'bramble_rags',
  room: 'ash_waystation',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 5, y: 7, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 4, y: 8, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'bramble', to: { x: 8, y: 7 }, wait: false },
    { do: 'walk', who: 'ves', to: { x: 5, y: 6 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', text: 'Bramble stops in the lee of the old wall and takes five faded red rags out of his jacket, one at a time, and lays them along his arm.' },
    { do: 'say', who: 'bramble', text: '{thinking}I\'ve been thinking about what to do with these.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{laughing}You\'ve been thinking about it for six rooms. I could hear it.' }, // (draft)
    { do: 'say', who: 'bramble', text: '{determined}Haddock\'s bell rings, but nobody can see where it is. So.' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'wait', seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'say', text: 'He knots them end to end, and the last one to the bootlace that holds the bell to his belt. A long red swallow-tail, faded to the colour of a scab, streams out behind him in what wind there is.' },
    // A lap round the two of you, so it can stream properly.
    { do: 'walk', who: 'bramble', to: { x: 8, y: 7 }, via: [{ x: 9, y: 6 }, { x: 9, y: 9 }, { x: 4, y: 9 }, { x: 4, y: 7 }, { x: 8, y: 8 }, { x: 8, y: 7 }], fast: true },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{proud}Now we\'re easy to find. If I get lost. Or you do.' },
    { do: 'say', who: 'ves', text: '{smile}You could be found from the far end of the road.' },
    { do: 'say', who: 'bramble', text: '{grin}That\'s the idea.' },
    { do: 'walk', who: 'ves', to: { x: 7, y: 6 } },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'say', text: 'Ves says nothing for a moment. Then she puts out a fingertip and straightens one of the rags.' },
    { do: 'wait', seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'face', who: 'bramble', at: 'player' },
    { do: 'say', who: 'bramble', text: '{glee}Oh! I nearly forgot. You helped, so. It was at the bottom of the pocket.' },
    { do: 'give', item: 'bell_pennant' },
    { do: 'give', item: 'rag_biscuit' },
    { do: 'say', who: 'ves', text: '{bored}It has a rag-shaped dent in it.' },
    { do: 'say', who: 'bramble', text: '{grin}That\'s where the flavour is.' },
  ],
};
