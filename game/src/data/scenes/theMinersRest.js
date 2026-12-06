// THE MINERS' REST (draft, 24 November 2026; made optional 27 November 2026): Z on the shift board
// (fp_miners_rest, 12-13, 3): DOWN AT 6. UP AT 4., and the afternoon shift's last peg was never moved. Then
// Bramble speaks, and the room hums back. He finds out it says back whatever you say, and so does Ves. The
// singer's marks on the stones (9,11) and (16,11) are looks of their own; nobody says who she was. No
// monsters in the room. Walks keep to row 4, x 10-15, and back to row 6.
export const THE_MINERS_REST = {
  id: 'the_miners_rest',
  room: 'fp_miners_rest',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" board goes (`until`).
  sees: ['the_miners_rest'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 11, y: 4, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 14, y: 4, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 12, y: 4 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 11, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 5 } },
    { do: 'walk', who: 'ves', to: { x: 11, y: 4 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 4 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "A slate on legs: DOWN AT 6. UP AT 4. Under it, two rows of tally pegs. The morning's have all been moved across. The afternoon's are one short." },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: "{thoughtful}...One peg short." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}Maybe they forgot to move it." },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'dong' },
    { do: 'say', text: "As he speaks, the room hums: a soft note out of the chalk itself, that goes on after he's stopped." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', who: 'bramble', text: "{glee}HELLO!" },
    { do: 'sound', name: 'dong' },
    { do: 'say', text: "HELLO, says the room, very softly, on one note." },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: "{shout}BRAMBLE IS BRILLIANT!" },
    { do: 'sound', name: 'dong' },
    { do: 'say', text: "BRILLIANT, the room agrees." },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'say', who: 'ves', text: "{bored}Bramble is loud." },
    { do: 'sound', name: 'dong' },
    { do: 'say', text: "LOUD, says the room." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'say', who: 'bramble', text: "{sheepish}...It's on your side." },
    { do: 'say', who: 'ves', text: "{laughing}It's on the side of whoever's talking. Somebody sat in here once and sang to it, I bet." },
  ],
};
