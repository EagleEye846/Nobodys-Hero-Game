// HART BEATEN (draft, 22 November 2026): the Heath Hart is down on his knees in the road, the
// fire gone out of his antlers in smoke. Proud to the last, he lets you by: he snaps off a tine
// for the town to know you by (the Hart's Tine), gets up, and goes off up the bank onto the
// heath. Marks heath_hart_passed. (The hero never speaks.)
export const HART_BEATEN = {
  id: 'hart_beaten',
  room: 'ash_town_gate',
  once: true,
  sees: ['heath_hart_passed'],

  actors: [
    { id: 'hart', look: 'anim:heath_hart_ow_kneel', x: 24, y: 11, plays: 'hart', centered: true, animation: 'heath_hart_ow_kneel', speed: 0.4 },
    { id: 'ves', look: 'prop:vesper_stand', x: 15, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 14, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'camera', to: { x: 20, y: 10 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'The old stag is down on his knees in the road. The fire has gone out of his antlers. Smoke goes up off every tine, thin and straight.' },
    { do: 'say', who: 'hart', text: '"Hhh."\n\n"Up, then. You\'ll go up whatever I do."' },
    { do: 'walk', who: 'player', to: { x: 20, y: 11 }, pace: 48 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'say', who: 'hart', text: '"Show them this, up there. They\'ll know I let you by."' },
    { do: 'sound', name: 'thud' },
    { do: 'say', text: 'He tips his head, and one burnt tine snaps off his antler and drops into the ash at your feet. The ember in its tip is still warm.' },
    { do: 'give', item: 'hart_tine' },
    { do: 'face', who: 'ves', at: 'hart' },
    { do: 'say', who: 'ves', text: '{thoughtful}Maybe he wasn\'t keeping us out. Maybe he was keeping the town in. {bored}He could have SAID.' }, // (draft)
    { do: 'say', who: 'bramble', text: '{sad}...Where are all the other deer?' },
    { do: 'say', who: 'ves', text: '{sad}Don\'t ask him that.' },
    { do: 'animate', who: 'hart', animation: 'heath_hart_ow_stand_r', speed: 0.3 },
    { do: 'wait', seconds: 0.5 },
    { do: 'animate', who: 'hart', animation: 'heath_hart_ow_walk_r', speed: 0.16 },
    { do: 'walk', who: 'hart', to: { x: 27, y: 9 }, pace: 22, keep: true },
    { do: 'leave', who: 'hart', seconds: 1.2 },
    { do: 'say', text: 'The Heath Hart goes off up the bank onto the heath above the gate, slowly, where he can see the road.' },
    { do: 'camera' },
    { do: 'music', song: 'ash' },
  ],
};
