// THE SQUARE, THEN (draft, 22 November 2026): Z on the easel in the old square (hearth_old_square,
// the prop's `playScene`). THEN AND NOW, taught here: the picture fills the screen (the vision
// hearth_square_then, src/overworld/hearthVisions.js), the square as it was, painted from where the
// easel stands: the clock tower back and left, the hare on the left, the linden on the right with a
// bench, and two children at the linden's foot on the side toward the clock, burying a little tin.
// The words say only what's in the picture; matching it to the square now is the player's. Ves and
// Bramble notice things; they don't say where to dig. Plays every time (it's looking at a picture).
// (29 Nov) Bramble steps up beside the easel to see. The hero never speaks.
export const SQUARE_THEN = {
  id: 'square_then',
  room: 'hearth_old_square',

  // Ves and Bramble stay where they are (they take over from whoever is following you).
  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 14, y: 16, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 15, y: 16, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    // (draft, 29 Nov 2026) Animated: Bramble comes up beside the easel to see; after the picture he and Ves
    // look out over the square, from the picture to the place and back.
    { do: 'walk', who: 'bramble', to: { x: 15, y: 15 }, pace: 14, wait: false },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'wait', seconds: 0.4 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'sound', name: 'page' },
    { do: 'vision', name: 'hearth_square_then', mood: 'calm', fade: 0.8 },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', text: "The old square, painted from just here, the summer before the fire.\n\nThe clock tower at the back, going. The stone hare on his plinth, in a garland. The linden in full leaf, with a bench under it." },
    { do: 'say', text: "At the foot of the linden, on the side towards the clock, two children are kneeling in the grass, putting a little tin box into the ground." },
    { do: 'wait', seconds: 1.2 },
    { do: 'vision' },
    { do: 'wait', seconds: 0.3 },
    // From the picture to the square: Bramble looks out over it, then back at the easel.
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', who: 'bramble', text: "{thinking}What were they burying?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{smile}Something they meant to come back for." },
  ],
};
