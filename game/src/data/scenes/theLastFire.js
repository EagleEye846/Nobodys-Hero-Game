// THE LAST FIRE: into the hollow under the leaning slab (camps_last_fire, the trigger at x 7),
// the sixth old camp and the last before the ember lands: the child's, and the newest (the ash has
// hardly got in under the slab; she was years after the others and never met them). A blanket patched in three
// colours over a stick for a shelter, her list pinned to it, a ring of white pebbles round a fire
// long out. Bramble reads the list. Ves, for once, hardly says anything: one line, near the end.
// Nobody makes a speech. The save crystal is in the ring. No monsters; the walks keep to x 5-13,
// rows 7-11. (draft)
export const THE_LAST_FIRE = {
  id: 'the_last_fire',
  room: 'camps_last_fire',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 6, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 5, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'say', text: 'The ground drops into a hollow under a great leaning slab of rock. The wind goes over the top of it and doesn\'t come down.' },
    // (27 Nov 2026) All three go down into the hollow together, slowly.
    { do: 'walk', who: 'player', to: { x: 13, y: 11 }, pace: 34, wait: false },
    { do: 'walk', who: 'ves', to: { x: 11, y: 10 }, pace: 32, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 7 }, pace: 34 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'Against the rock, somebody small made a shelter out of a blanket and a stick. The blanket is patched in three colours: linen, tan and plum.\n\nIn front of it, a ring of white pebbles round a fire, long out. They must have been carried here a pocketful at a time.\n\nThe ash has hardly got in under the slab. Of all the camps on the road, this one is the newest.' },
    { do: 'wait', seconds: 1 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', who: 'bramble', text: '{thinking}There\'s a list. Pinned on.' },
    { do: 'say', text: 'THINGS A HERO NEEDS.\n\nA SWORD. (A STICK FOR NOW.)\nA CAPE. (BLANKET.)\nA ROPE. (LEFT IT ON THE STAIR. THE NEXT ONE WILL NEED IT MORE.)' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: '{thinking}"To not be... scared."' },
    { do: 'say', text: 'That line has been crossed out. Under it, smaller, someone has written:' },
    { do: 'wait', seconds: 1 },
    { do: 'say', who: 'bramble', text: '{sad}..."To go anyway."' },
    { do: 'wait', seconds: 2 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{worried}Ves?' },
    { do: 'wait', seconds: 1.8 },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'act', who: 'ves', act: 'crouch' },
    { do: 'say', text: 'Ves doesn\'t say anything. She sits down by the cold ring, with her umbrella across her knees.' },
    { do: 'wait', seconds: 1.6 },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 8 }, pace: 22 },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 2.4 },
    { do: 'say', who: 'ves', text: '{sad}...She was smaller than you.' },
    { do: 'wait', seconds: 2 },
    { do: 'say', who: 'bramble', text: '{determined}I\'m going anyway too.' },
    { do: 'wait', seconds: 2 },
    { do: 'say', text: 'Ves doesn\'t answer. She doesn\'t tell him off, either.\n\nIt\'s quiet in the hollow. You could stay a while.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'ves', act: 'stand' },
    { do: 'face', who: 'ves', at: 'bramble' },
  ],
};
