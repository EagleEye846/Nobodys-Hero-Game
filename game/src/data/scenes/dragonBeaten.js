// THE DRAGON BEATEN (draft, 23 November 2026): after the Cinderwyrm's fight, at the cave mouth
// (el_cave_mouth). It lies with its head on the stone at the mouth of its cave; the last of its fire
// is in its eye, and it looks at the light a long while; then the eye closes and the fire goes out of
// it (its last words were in the battle: "...The last small one... had a light... like that.").
// Whether it is dead is not said. Ves is dry about "again"; Bramble keeps Ferris's hat. The small
// scale from over its eye is the keepsake (wyrm_scale). Marks cinderwyrm_beaten for area 6.
// (draft, for Patrick: the line about the cracks outside going dark ties the land's fire to it.)
// The hero never speaks.
export const DRAGON_BEATEN = {
  id: 'dragon_beaten',
  room: 'el_cave_mouth',
  once: true,
  sees: ['cinderwyrm_beaten'],

  actors: [
    { id: 'wyrm', look: 'anim:cinderwyrm_ow_fall', x: 18, y: 6.05, plays: 'wyrm', centered: true, animation: 'cinderwyrm_ow_fall', speed: 9999 },
    { id: 'ves', look: 'prop:vesper_stand', x: 24, y: 7, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 23, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music', song: null },
    { do: 'stage', sky: 0.3 },
    // (5 Dec 2026, Patrick: its head jerked up and down) `speed` is seconds a frame, so 0.01 ran the fall
    // clip round a hundred times a second. 9999 holds its first frame, head still up, till the fall below.
    { do: 'animate', who: 'wyrm', animation: 'cinderwyrm_ow_fall', speed: 9999 },
    { do: 'camera', to: { x: 20, y: 7 } },
    { do: 'wait', seconds: 1.6 },
    { do: 'say', text: 'The Cinderwyrm lies with its head on the stone at the mouth of its cave. The fire has gone out of its throat. There is a little left, in its eye.' },
    { do: 'say', text: 'It looks at the light you carry for a long time.' },
    { do: 'wait', seconds: 1.0 },
    { do: 'animate', who: 'wyrm', animation: 'cinderwyrm_ow_fall', speed: 0.3, once: true, seconds: 3.6 },
    { do: 'stage', sky: 0, seconds: 3 },
    { do: 'animate', who: 'wyrm', animation: 'cinderwyrm_ow_fallen', speed: 0.6 },
    { do: 'say', text: 'Then the eye closes, and the last of the fire goes out.' },
    { do: 'wait', seconds: 1.8 },
    { do: 'say', text: 'Behind you, all down the ledge, the cracks in the ground have stopped glowing.' },
    { do: 'wait', seconds: 1.0 },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: '{thoughtful}"Again," it said.' },
    { do: 'say', who: 'ves', text: '{thoughtful}Somebody small came up here with a light once. That narrows it down to us and one other.' },
    { do: 'say', text: 'Bramble is still holding the hat. He turns it round in his hands, and brushes the ash off the brim.' },
    { do: 'say', who: 'bramble', text: "{sad}He'd have hated missing that." },
    { do: 'say', who: 'bramble', text: "{sad}...I'm keeping his hat." },
    { do: 'say', who: 'ves', text: '{sad}Yes. You are.' },
    { do: 'wait', seconds: 1.0 },
    { do: 'say', text: 'A small scale has come loose from over its eye. It is black, with a line of ember still in it, and cold to the touch.' },
    { do: 'give', item: 'wyrm_scale' },
    { do: 'camera' },
  ],
};
