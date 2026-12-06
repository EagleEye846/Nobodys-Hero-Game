// ORCHARD TALK: in the black orchard (ash_orchard), Bramble brings up the top of the Last Light:
// Corrie knocking Ves and the hero down, and his "My turn." Ves teases him, then means it, once. (draft)
// (27 Nov 2026) Optional: Z on the crow on the ash (21,5). Bramble shows you how he said it, at the crow,
// and the crow leaves at once. Walks: Ves to (19,6), Bramble to (22,6); the crow flies off north (21,0).
// The gull keeps to x 5-11 and the peatstack to x 29-34, the ashlings to rows 13-14.
export const ORCHARD_TALK = {
  id: 'orchard_talk',
  room: 'ash_orchard',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the crow goes (`until`).
  sees: ['orchard_talk'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 19, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 18, y: 10, portrait: 'bramble', plays: 'bramble' },
    // Takes over from the crow prop (cast: 'orchard_crow').
    { id: 'crow', look: 'prop:cl6_crow', x: 21, y: 5, plays: 'orchard_crow', animation: 'cl6_crow', speed: 0.3 },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 19, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 6 }, ease: 'settle' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', text: 'Between the black trees it\'s very quiet. A crow sits in the ash and watches you, not bothered in the least.' },
    { do: 'say', who: 'bramble', text: '{thinking}Ves. At the top of the Last Light. When Corrie knocked you both down.' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: '{bored}I remember. I was there. On the floor, mostly.' },
    { do: 'say', who: 'bramble', text: '{proud}I said "My turn." Did you hear me say it?' },
    { do: 'say', who: 'ves', text: '{smile}The whole tower heard you say it.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{determined}I\'ll do it again. Watch.' },
    // He squares up to the crow, as if it were the weather itself.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'act', who: 'bramble', act: 'lunge', wait: false },
    { do: 'say', who: 'bramble', text: '{glee}MY TURN!', shake: true },
    { do: 'sound', name: 'flutter' },
    { do: 'walk', who: 'crow', to: { x: 21.5, y: 0 }, ease: 'in', arc: 18, pace: 110 },
    { do: 'leave', who: 'crow', instant: true },
    { do: 'wait', seconds: 0.5 },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{proud}See? It was good. I\'d been saving it.' },
    { do: 'say', who: 'ves', text: '{laughing}You save everything. The bell, the line. Do you save string?' },
    { do: 'say', who: 'bramble', text: '{grin}...Some string.' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'ves', text: '{smile}It was good, Bramble.' },
    { do: 'act', who: 'bramble', act: 'hop', wait: false },
    { do: 'wait', seconds: 0.4 },
  ],
};
