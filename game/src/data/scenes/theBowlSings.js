// THE BOWL SINGS: down the aisle into the floor of the singing bowl (camps_singing_bowl, the
// trigger at x 8), the fifth old camp, the singer's alone. The singer's seat, the rings in the ash, and a tuning fork in
// a crack. Ves says to flick it; nobody knows what it will do. The fork rings one clear note and
// the bowl sings it back, fuller, like a lot of voices at once ("Five. A singer. ... the mountain
// sang back."). Bramble says it sounds like lots of people; Ves says it's only the rock.
// Afterwards Z on the fork plays fork_rings. No monsters. (draft)
export const THE_BOWL_SINGS = {
  id: 'the_bowl_sings',
  room: 'camps_singing_bowl',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 7, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 6, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'say', text: 'The aisle leads down into a round bowl of rock. Ledges go up all round it, ring on ring, like seats.\n\nIn the middle there\'s a flat stone, worn smooth, and beside it something thin and bright sticking up out of a crack.' },
    // (27 Nov 2026) All three go down the aisle together, slowly.
    { do: 'walk', who: 'player', to: { x: 13, y: 10 }, pace: 36, wait: false },
    { do: 'walk', who: 'ves', to: { x: 11, y: 11 }, pace: 34, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 10 }, pace: 36 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: 'A tuning fork, pushed into the rock and standing up straight. Round the stone, faint rings in the ash, wide and even, like the rings round a stone dropped in a pond.' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: '{surprised}What\'s it for?' },
    { do: 'say', who: 'ves', text: '{tender}..."Five. A singer. Sang in the Gallery for three days. The mountain sang back."' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'ves', text: '{smile}Go on, then. Flick it.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sing', notes: [81], step: 3.2, voices: ['glock', 'vibesBowed'] },
    { do: 'wait', seconds: 1.6 },
    { do: 'say', text: 'One clear note rings out over the ash.' },
    { do: 'sing', notes: [57, 61, 64, 69], step: 1.1, voices: ['choir'] },
    { do: 'wait', seconds: 1.5 },
    // They look up round the ledges for the singers. There aren't any.
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'wait', seconds: 2 },
    { do: 'say', text: 'And the bowl sings it back. The note goes round the ledges and comes home again, softer and fuller, as if a great many people were humming it at once.' },
    { do: 'wait', seconds: 1 },
    { do: 'say', who: 'bramble', text: '{awed}...It sang back.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{worried}It sounds like lots of people.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'ves', text: '{thoughtful}...It\'s only the rock.' },
    { do: 'wait', seconds: 1 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}Bramble. Don\'t sing.' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', who: 'bramble', text: '{sheepish}I wasn\'t going to.' },
  ],
};
