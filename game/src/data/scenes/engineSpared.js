// OLD NO. 2 SPARED (draft, 25 November 2026): you checked the streets and told it to stand down. The fire's out;
// it has been out a long time. It lets its nozzle down, gives you the brass off it, and rolls home to the
// engine house. "...Out. It's out." Marks engine_passed. (The hero never speaks.)
export const ENGINE_SPARED = {
  id: 'engine_spared',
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
    { do: 'say', text: 'The pump slows. The last of the water runs out of the nozzle onto the cobbles. The bell gives one more small ring, and stops.' },
    { do: 'say', who: 'engine', text: '...Streets clear?' },
    { do: 'say', who: 'bramble', text: '{proud}All of them! We looked!' },
    { do: 'say', who: 'ves', text: '{tender}It\'s out. It went out ages ago. You can stop now.\n\n{bored}Sit down. I\'d have sat down eighty years ago.' },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', who: 'engine', text: '...Out.' },
    { do: 'say', who: 'engine', text: "...It's out." },
    { do: 'walk', who: 'player', to: { x: 15, y: 11 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'sound', name: 'thud' },
    { do: 'say', text: 'Its nozzle comes down, slow, onto the cobbles at your feet, and the brass end of it comes loose in your hand.' },
    { do: 'give', item: 'brass_nozzle' },
    { do: 'say', who: 'bramble', text: '{surprised}It gave us its NOSE.' },
    { do: 'say', who: 'ves', text: "{smile}Don't call it that to its face." },
    { do: 'animate', who: 'engine', animation: 'cinderford_engine_ow_roll_l', speed: 0.16 },
    { do: 'walk', who: 'engine', to: { x: 19, y: 15 }, pace: 18, keep: true },
    { do: 'walk', who: 'engine', to: { x: 2, y: 15 }, pace: 22, keep: true },
    { do: 'leave', who: 'engine', seconds: 1.2 },
    { do: 'say', text: 'Old No. 2 rolls home across the square, out to the engine house, ringing very softly the whole way. Its doors are open. It goes in.' },
    { do: 'camera' },
    { do: 'music', song: 'cinderford' },
  ],
};
