// FIRST ASH: on the tideline (ash_tideline, the trigger at x 11), where the sand gives out and
// the ash begins. It's coming down slowly out of a grey sky, and Bramble is sure it's snow.
// The monsters keep to the east end (x 19-34). (draft)
// (27 Nov 2026, draft) Animated: Ves steps up beside you; Bramble runs out to catch it, hopping about
// under the flakes, mouth open, and stops dead when it's warm. Walks: Ves to (12,4), Bramble round
// (15,8), (16,10) and back to (13,9): open ash just past the line, clear of the tree (14,11).
export const FIRST_ASH = {
  id: 'first_ash',
  room: 'ash_tideline',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 10, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 9, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 12, y: 4 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 9 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', text: 'Something pale comes drifting down out of the grey sky. Then more of it, slowly, settling on your sleeves without a sound.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}SNOW! I\'ve never seen snow!' },
    // Off he goes, after it, hopping, with his mouth open.
    { do: 'walk', who: 'bramble', to: { x: 15, y: 8 }, ease: 'both', arc: 6, pace: 50 },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 10 }, ease: 'both', arc: 6, pace: 50 },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 9 }, ease: 'both', arc: 6, pace: 50 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'wait', seconds: 0.5 },
    { do: 'emote', who: 'bramble', emote: '?' },
    { do: 'say', who: 'bramble', text: '{surprised}...It\'s warm. Is snow warm?' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}It looks like snow. It isn\'t. Don\'t eat it, Bramble.' }, // (draft)
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{worried}...I wasn\'t going to eat it.' },
    { do: 'wait', seconds: 0.4 },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: '{thoughtful}It\'s ash. Something up there has been burning for a long time.' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'bramble', text: '{worried}How long?' },
    { do: 'say', who: 'ves', text: '{smile}Longer than you\'ve been alive. {bored}Longer than I\'ve been alive, and I\'m ANCIENT. Keep walking. And close your mouth.' }, // (draft)
    { do: 'act', who: 'bramble', act: 'nod' },
  ],
};
