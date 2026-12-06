// WAYSTATION TALK: in the lee of the old waystation's wall (ash_waystation), Bramble asks about the
// last word in Haddock's ledger. No monsters in this room. (draft)
// (27 Nov 2026) Optional: Z on the cold fire (11,4). Bramble writes "found" in its ash with a stick, one
// letter at a time, and Ves comes round to read it. Walks: Bramble to (10,5), Ves to (13,5), then (12,5);
// the shelter's flagged floor, clear of the hedgehog (16,5).
export const WAYSTATION_TALK = {
  id: 'waystation_talk',
  room: 'ash_waystation',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the fire goes back to plain words (`until`).
  sees: ['waystation_talk'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 13, y: 7, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 12, y: 8, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'bramble', to: { x: 10, y: 5 }, wait: false },
    { do: 'walk', who: 'ves', to: { x: 13, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'say', text: 'The wind drops in the lee of the old wall. For a moment it is almost warm.' },
    { do: 'say', who: 'bramble', text: '{thinking}Ves. Haddock wrote "found" at the end of his book. What was found?' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{thoughtful}...Corrie, maybe. Or Haddock was. Or it\'s the word you write when there isn\'t a better one.' },
    { do: 'say', who: 'bramble', text: '{worried}That\'s not an answer.' },
    { do: 'say', who: 'ves', text: '{smile}No. It\'s a lightman\'s answer. Get used to them.' }, // (draft)
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{determined}When we get where we\'re going, I\'m writing "found" in something.' },
    { do: 'say', who: 'ves', text: '{sly}You\'ll have to learn to spell it first.' },
    // He takes a burnt stick from the ring and writes it in the cold ash, there and then.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'twig' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', who: 'bramble', text: '{grin}F. O. U. N...' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', who: 'bramble', text: '{proud}...D!' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'walk', who: 'ves', to: { x: 12, y: 5 } },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: 'It says FOUND, in the ash of the fire. The N is the wrong way round.' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: '{smile}...Fine. Well done.' }, // (draft)
    { do: 'act', who: 'bramble', act: 'hop' },
  ],
};
