// THE SINGING CHAMBER (draft, 24 November 2026; made optional 27 November 2026): the Flint Pits' secret
// (fp_singing_chamber). Z on the marked stone by the west wall (4,6). The singer (the fifth of the six) sat out
// a night in here; her marks on every stone go down the line, like a lullaby. Bramble sings them, and it works
// on him. Then the shawl on the ledge (8,5), a note under a flint on top of it: FOR THE COLD ONE AFTER ME. She
// never knew who would come; nobody says who she was. No monsters. Walks keep to x 4-6, rows 5-7.
export const THE_SINGING_CHAMBER = {
  id: 'the_singing_chamber',
  room: 'fp_singing_chamber',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" stone goes (`until`).
  sees: ['the_singing_chamber'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 6, y: 5, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 4, y: 5, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 5, y: 6 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 6, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', text: "A little round room. Every stone is covered in the marks, notes on a line, and here they all go down instead of up, slow and soft, like a lullaby." },
    { do: 'say', who: 'bramble', text: "{grin}I can sing these. Listen. Laaa... laaa... laaaa..." },
    { do: 'sound', name: 'lull' },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'bramble', text: "{bored}...laaa......" },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'emote', who: 'bramble', emote: '...' },
    { do: 'sound', name: 'breath' },
    { do: 'say', text: "Halfway down the line, Bramble sits down. By the bottom of it, he's asleep." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{laughing}...It's a lullaby, Bramble. It works." },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'clack' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'say', who: 'bramble', text: "{surprised}I wasn't asleep! I was singing with my eyes shut!" },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', text: "On a ledge, a shawl, folded small. A note under a flint on top of it: FOR THE COLD ONE AFTER ME." },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: "{thinking}Who's the cold one?" },
    { do: 'say', who: 'ves', text: "{smile}Whoever came next. She didn't know." },
    { do: 'say', who: 'bramble', text: "{grin}...That's us, then." },
    { do: 'say', who: 'ves', text: "{smile}I'm always cold." },
  ],
};
