// FORK RINGS: Z on the singer's tuning fork (camps_singing_bowl) once the bowl has sung the first
// time (the_bowl_sings). The note, and the bowl answering. As often as you like. (draft)
export const FORK_RINGS = {
  id: 'fork_rings',
  room: 'camps_singing_bowl',
  once: false,

  actors: [],

  steps: [
    { do: 'sing', notes: [81], step: 3.2, voices: ['glock', 'vibesBowed'] },
    { do: 'wait', seconds: 1.4 },
    { do: 'sing', notes: [57, 61, 64, 69], step: 1.1, voices: ['choir'] },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', text: 'The note goes up and round the ledges of the bowl, and comes home again, softer, a great many voices at once.' },
  ],
};
