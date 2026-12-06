// THE CLAW STAIR (draft, 23 November 2026; made optional 27 November 2026): Z on the claw marks on the rock above
// the middle terrace (el_claw_stair, 10,12). Three great scores gouged down the rock, their edges turned to glass.
// Bramble puts his arm in one to see how deep it goes, a bit of glass gives, and he ends up behind Ves.
// Nobody says what made them. Walks keep to x 10-13, rows 13-14 (the furzepig patrols x 23-28, row 14).
export const THE_CLAW_STAIR = {
  id: 'the_claw_stair',
  room: 'el_claw_stair',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the marks' Z goes back to their own words.
  sees: ['the_claw_stair'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 16, y: 24, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 17, y: 24, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 11, y: 14 }, pace: 44 },
    { do: 'walk', who: 'ves', to: { x: 12, y: 14 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 13 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "Down the rock above the terrace run three great scores, gouged deep, each one wider than your hand. Their edges have turned to glass." },
    // He reaches into the middle one to see how far it goes.
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', text: "Bramble reaches into the middle one. His arm goes in up to the shoulder." },
    { do: 'say', who: 'bramble', text: "{surprised}It's DEEP. My whole arm fits." },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'bramble', text: "{scared}...Ves. What makes marks like THAT?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{worried}...Something with very big hands." },
    // A bit of the glassy edge gives under his arm.
    { do: 'sound', name: 'crumble' },
    { do: 'quake', amount: 0.5, seconds: 0.25 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 14 }, arc: 6, fast: true },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}It was a bit of glass, Bramble." },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'bramble', text: "{sheepish}I know. I'm staying here anyway." },
  ],
};
