// ROUND AGAIN (draft, 26 November 2026): fp_echo_galleries, the first time a wrong way is walked to its end
// (draft, 30 Nov 2026: the galleries were rebuilt; the trigger is now the last tile before the first fork's wrong
// way's door, 8,15, and Ves and Bramble stand behind you there, 6,15 and 7,15). The gallery bends round in
// the dark and comes out at the start, by the carved hand. Bramble knows the hand; Ves is unimpressed.
// Once only: after it the wrong ways loop you back with no words, as before. Nobody walks: Ves and Bramble
// speak from where they follow (a point, a sigh, a shake of the head: 27 Nov 2026), and the knappers' rows (4 and 12) are nowhere near that dead end.
export const ROUND_AGAIN = {
  id: 'round_again',
  room: 'fp_echo_galleries',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 6, y: 15, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 7, y: 15, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'textbox', top: true },
    { do: 'say', text: "The gallery bends, and bends again, every yard of it like the last. Then a red glow ahead, and in it a hand carved in a pillar of chalk, pointing up." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', who: 'bramble', text: "{surprised}That's the same hand! That's OUR hand! We're back where we started!" },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{bored}The long way round to nowhere. Lovely." },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'goto', room: 'fp_echo_galleries', spawn: { x: 3, y: 12 } },
  ],
};
