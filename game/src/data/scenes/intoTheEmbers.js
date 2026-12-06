// INTO THE EMBERS (draft, 23 November 2026): the ash line (el_ash_line, the trigger at x 12), the first
// room of the ember lands. The grey ash of the whole chapter so far stops along a line, and past it the
// ground is black and warm, and further on it glows. The pointing tree on the rise. Short: a look, and
// Bramble's feet. Walks keep to x 12-16, rows 8-10 (the adder is at x 26-32, row 15).
export const INTO_THE_EMBERS = {
  id: 'into_the_embers',
  room: 'el_ash_line',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 11, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 11, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 13, y: 9 }, pace: 44 },
    { do: 'walk', who: 'ves', to: { x: 12, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 10 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "The grey stops. Not little by little: all along a line, the way the sea stops on a beach. On the far side of it the ground is black." },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 10 }, pace: 40 },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{surprised}It's WARM! Through my boots!" },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{bored}Everything's warm. Look at it." },
    { do: 'camera', to: { x: 24, y: 9 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "Further on, the ground glows, in a band from one side to the other, like a fire somebody raked flat and walked away from. Past it, the sky is red along the bottom." },
    { do: 'camera' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: "{worried}...Is it on fire?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}Was. A long time ago, by the look of it." },
    { do: 'camera', to: { x: 15, y: 5 } },
    { do: 'wait', seconds: 0.5 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{thinking}Even the tree's pointing at it." },
    { do: 'camera' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{smile}Then we won't get lost." },
    { do: 'camera' },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 10 }, wait: false },
  ],
};
