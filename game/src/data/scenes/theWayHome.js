// THE WAY HOME (draft, 24 November 2026): chapter 6's ending, "Home again", begins. After the Cinderwyrm
// (dragon_beaten), the first time you walk back along the cave mouth's upper ledge towards the step down
// (the strip at x 28, rows 7-10 of el_cave_mouth, only after dragon_beaten: the only way off the ledge,
// so it can't be missed), Bramble asks if they can go back now. The long way back is told, not walked, and you come down off the drifts at the back of Hearth
// at dawn (home_east_drifts, where home_at_dawn plays). It saves when you get there.
// Ves and Bramble step in from where they're following you (their places below are only a fallback). No monsters in
// the room. The hero never speaks. (Nothing in the Cinderwyrm's own scenes is changed.)
export const THE_WAY_HOME = {
  id: 'the_way_home',
  room: 'el_cave_mouth',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 26, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 25, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'face', who: 'ves', at: 'player' },
    { do: 'face', who: 'bramble', at: 'player' },
    { do: 'face', who: 'player', at: 'bramble' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "Bramble has Ferris's hat held against his chest with both arms." },
    { do: 'say', who: 'bramble', text: '{sad}...Can we go back now?' },
    { do: 'say', who: 'ves', text: '{smile}Yes. We can go back now.' },
    { do: 'say', who: 'ves', text: "{smile}Somebody in Hearth will have the kettle on. They always do. It's practically the law." },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', text: 'The way back is long, and quiet. Nothing on it glows any more. You walk it the way you walk home from somewhere: without saying much, and without hurrying.' },
    { do: 'stage', dim: 1, seconds: 2.2 },
    { do: 'wait', seconds: 2.4 },
    { do: 'goto', room: 'home_east_drifts', spawn: { x: 24, y: 9 }, save: true },
  ],
};
