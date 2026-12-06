// DOWN THE SHAFT (draft, 24 November 2026): the Flint Pits' shaft head (fp_shaft_head, the line across row 5).
// The old road down has slid away; the miners' windlass and basket are the only way on. The three of you
// climb in, Ves winds you down a turn at a time, and the light shrinks to a coin. The windlass stands at
// x 13-15 row 8, the shaft's mouth at row 9, the basket at (16-17, 9). Walks keep to x 9-16, rows 4-10, round the west and south of the windlass.
// No monsters in the room.
export const DOWN_THE_SHAFT = {
  id: 'down_the_shaft',
  room: 'fp_shaft_head',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 9, y: 4, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 12, y: 4, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 12, y: 7 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 10, y: 7 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 8 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'say', text: "The old road down to the red country is gone: a slip of white chalk and then nothing. All that's left is a round black shaft in the turf, with a windlass over it and a basket on its rope." },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'emote', who: 'bramble', emote: 'sweat' },
    { do: 'say', who: 'bramble', text: "{scared}Down THERE?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}It's that or jump." },
    { do: 'wait', seconds: 0.6 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}...How far would we jump?" },
    { do: 'say', who: 'ves', text: "{smile}All the way." },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 10 }, pace: 60 },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 10 }, pace: 60 },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 9 }, arc: 8, pace: 50 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'say', who: 'bramble', text: "{glee}Bagsy the middle!" },
    // (27 Nov 2026) The other two follow him over, round the south of the windlass, and Ves climbs in.
    { do: 'walk', who: 'ves', to: { x: 10, y: 10 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 12, y: 10 }, pace: 44 },
    { do: 'walk', who: 'ves', to: { x: 15, y: 10 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 17, y: 10 }, pace: 44 },
    { do: 'walk', who: 'ves', to: { x: 17, y: 9 }, arc: 6, pace: 40 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'sound', name: 'creak' },
    { do: 'quake', amount: 0.4, seconds: 0.3 },
    { do: 'say', text: "The three of you squeeze into the basket. Ves takes hold of the rope." },
    { do: 'say', who: 'ves', text: "{determined}Hold on to something." },
    { do: 'say', who: 'bramble', text: "{scared}I'm holding on to YOU." },
    // (29 Nov 2026, Patrick: an actual animation of the way down) The ride down (basketVision.js): a pull of the
    // rope every 0.9 s, a creak with each, then the floor and the bump.
    { do: 'sound', name: 'creak' },
    { do: 'vision', name: 'basket', mood: 'lower', fade: 0.5 },
    { do: 'wait', seconds: 0.9 },
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.9 },
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.9 },
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.9 },
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.9 },
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.9 },
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.8 },
    { do: 'vision', name: 'basket', mood: 'land' },
    { do: 'wait', seconds: 1.4 },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 1, seconds: 0.3 },
    { do: 'wait', seconds: 1.6 },
    { do: 'goto', room: 'fp_knapping_floor', spawn: { x: 7, y: 6 } },
  ],
};
