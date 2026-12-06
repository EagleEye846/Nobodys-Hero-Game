// OLD NO. 2 BEATEN (draft, 25 November 2026): its boiler's spent and its hoses hang limp. It still thinks there's
// a fire, and that it lost. Ves tells it the fire went out years ago. It gives you its nozzle, beaten as spared,
// and rolls home slowly to the engine house. Marks engine_passed. (The hero never speaks.)
export const ENGINE_BEATEN = {
  id: 'engine_beaten',
  room: 'fd_fire_square',
  once: true,
  sees: ['engine_passed'],

  actors: [
    { id: 'engine', look: 'anim:cinderford_engine_ow_rest', x: 19, y: 11, plays: 'engine', centered: true, animation: 'cinderford_engine_ow_rest', speed: 0.4 },
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 12, y: 12, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'camera', to: { x: 16, y: 10 } },
    { do: 'wait', seconds: 1 },
    { do: 'say', text: 'Steam comes off the old engine in a long sigh. Its hoses hang slack. Water drips off the nozzle onto the cobbles, slower and slower.' },
    { do: 'say', who: 'engine', text: '...Too late. Too late again.' },
    { do: 'say', who: 'engine', text: '...Tell them. Tell them we came as fast as we could.' },
    { do: 'wait', seconds: 1 },
    { do: 'say', who: 'ves', text: "{sad}...There's nothing burning. There hasn't been for a hundred years." },
    { do: 'say', who: 'bramble', text: "{sad}You got here. That counts." },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', who: 'engine', text: '...Out?' },
    { do: 'say', who: 'engine', text: "...It's out." },
    { do: 'walk', who: 'player', to: { x: 15, y: 11 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'sound', name: 'thud' },
    { do: 'say', text: 'Its nozzle comes down onto the cobbles at your feet, and the brass end of it comes loose in your hand.' },
    { do: 'give', item: 'brass_nozzle' },
    { do: 'animate', who: 'engine', animation: 'cinderford_engine_ow_roll_l', speed: 0.2 },
    { do: 'walk', who: 'engine', to: { x: 19, y: 15 }, pace: 14, keep: true },
    { do: 'walk', who: 'engine', to: { x: 2, y: 15 }, pace: 18, keep: true },
    { do: 'leave', who: 'engine', seconds: 1.2 },
    { do: 'say', text: 'Old No. 2 rolls home across the square to the engine house, slowly, without its bell.' },
    { do: 'camera' },
    { do: 'music', song: 'cinderford' },
  ],
};
