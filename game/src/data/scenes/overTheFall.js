// OVER THE FALL (draft, 23 Nov puzzle pass): the Cave-In, the first time the
// draught at the foot of the fall throws you up and over it. You come down on
// the far side under the roof that just spoke, and Ves, who went up on her
// umbrella with you, has a word about it. Short: the float is the thing.
//
// Clearance: no walking. The trigger is where the draught sets you down (28,
// rows 7 to 9); the magpie mole keeps to row 5 and the slagling to row 13.
export const OVER_THE_FALL = {
  // Triggers in rooms name the scene by this id.
  id: 'over_the_fall',
  // The room it's made for, used by the Cutscene Maker's map and preview.
  room: 'diggings_cave_in',
  // false: it plays every time you step on its trigger, not just the first time.
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 28, y: 9, portrait: 'vesper', plays: 'vesper' },
  ],

  steps: [
    { do: 'wait', seconds: 0.5 },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'say', text: 'Up through the dust, over the top of the fall with the roof close enough to touch, and down on the far side. Behind you, somewhere under all that rock, the line goes on without anyone.' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'wait', seconds: 0.3 },
    { do: 'say', who: 'ves', text: '{surprised}...The mine picked us up.\n\n{proud}I\'ll be telling people I meant that.' },
  ],
};
