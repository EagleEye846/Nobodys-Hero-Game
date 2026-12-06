// THE SLATES (draft, 25 November 2026; made optional 27 November 2026): Z on the blackboard in Cinderford's
// schoolhouse (fd_schoolhouse, 9,4). Desks in rows, a slate on every desk, the board: WHAT I WANT TO BE. Most of
// the slates say THE HERO (the game's title, quietly: nobody says it). Bramble goes quiet, which is rare; Ves says
// one dry, kind thing; then Bramble takes the chalk and puts down his own answer. No monsters. Walks keep to
// rows 5-6, x 8-14 (the desks are on rows 7 and 10).
export const THE_SLATES = {
  id: 'the_slates',
  room: 'fd_schoolhouse',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the board's Z goes back to its own words.
  sees: ['the_slates'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 10, y: 14, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 12, y: 14, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 14, y: 6 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 12, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 6 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'A schoolroom. Desks in rows, a slate on each. On the board, in joined-up chalk: WHAT I WANT TO BE.' },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 6 }, pace: 34 },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', text: 'THE HERO, says the slate on the nearest desk. THE HERO, says the next. And the next.' },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', text: "Bramble doesn't say anything at all." },
    { do: 'wait', seconds: 1 },
    { do: 'walk', who: 'ves', to: { x: 9, y: 6 }, pace: 30 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}...Good spelling, though. All of them.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{sad}...Yeah.' },
    { do: 'wait', seconds: 0.6 },
    // He goes up to the board, finds a stub of chalk in the tray, and writes.
    { do: 'walk', who: 'bramble', to: { x: 10, y: 5 }, pace: 34 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'clink' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'squeak' },
    { do: 'say', text: 'He finds a stub of chalk in the tray, and down in the corner of the board, very small, he writes something.' },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 6 }, ease: 'out', pace: 40 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', text: 'BRAMBLE, it says.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{sly}You're meant to put what you want to be." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{determined}I did.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: '{laughing}...Fair enough.' },
  ],
};
