// HART SPARED (draft, 22 November 2026): you kept off his heather and hid your light, and the
// Heath Hart stands aside. He gives you a tine for the town to know you by (the Hart's Tine) and
// goes up onto the heath. Marks heath_hart_passed. (The hero never speaks.)
export const HART_SPARED = {
  id: 'hart_spared',
  room: 'ash_town_gate',
  once: true,
  sees: ['heath_hart_passed'],

  actors: [
    { id: 'hart', look: 'anim:heath_hart_ow_stand', x: 24, y: 11, plays: 'hart', centered: true, animation: 'heath_hart_ow_stand', speed: 0.3 },
    { id: 'ves', look: 'prop:vesper_stand', x: 15, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 14, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'camera', to: { x: 20, y: 10 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'The embers in the old stag\'s antlers have sunk to a low red. He stands in the road a long time, looking at you, and at the light behind your back.' },
    { do: 'say', who: 'hart', text: '"You kept off my heather."' },
    { do: 'say', who: 'hart', text: '"...Go up, then. Show them this. They\'ll know I let you by."' },
    { do: 'walk', who: 'player', to: { x: 20, y: 11 }, pace: 48 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'sound', name: 'thud' },
    { do: 'say', text: 'He lowers his head, and one burnt tine snaps off his antler and drops into the ash at your feet. The ember in its tip is still warm.' },
    { do: 'give', item: 'hart_tine' },
    { do: 'say', who: 'bramble', text: '{surprised}He gave us a bit of his HEAD.' },
    { do: 'say', who: 'ves', text: '{smile}It\'s a compliment. Probably. Say thank you.' },
    { do: 'animate', who: 'hart', animation: 'heath_hart_ow_stand_r', speed: 0.3 },
    { do: 'wait', seconds: 0.5 },
    { do: 'animate', who: 'hart', animation: 'heath_hart_ow_walk_r', speed: 0.16 },
    { do: 'walk', who: 'hart', to: { x: 27, y: 9 }, pace: 22, keep: true },
    { do: 'leave', who: 'hart', seconds: 1.2 },
    { do: 'say', text: 'The Heath Hart steps off the road and goes up the bank onto the heath above the gate, and stands there against the sky, where he can see the road.' },
    { do: 'camera' },
    { do: 'music', song: 'ash' },
  ],
};
