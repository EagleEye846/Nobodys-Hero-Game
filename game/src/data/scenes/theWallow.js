// THE WALLOW (draft, 24 November 2026; mandatory again 4 December 2026): plays as you come in (bh_wallow, the
// trigger at x 8); the three walk over to the glassy patch at the rim of the hollow (13,14). A vast smooth hollow pressed into the hill, glassy, warm as a bed. Bramble
// lies down in it like it's a bed; the hills breathe, the warm ground puffs up under him, and he's out of it
// a good deal faster than he went in. Nobody says what lay here. No monsters in the room; walks keep to the
// west rim and just inside it (x 11-16, rows 12-16).
export const THE_WALLOW = {
  id: 'the_wallow',
  room: 'bh_wallow',
  once: true,
  sees: ['the_wallow'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 6, y: 13, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 6, y: 15, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 11, y: 14 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 10, y: 13 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 15 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'walk', who: 'ves', to: { x: 12, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 16 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 19, y: 14 }, ease: 'both' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "The hill falls away into a hollow so wide and so smooth the land can't have made it: black glass, polished in long curving sweeps. No ash lies in it. The whole of it is warm, the way a bed is warm." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: "{glee}It's WARM! It's like a big bed!" },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 15 }, fast: true },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', text: "He lies down in the bottom of it and wriggles, the way you do in a bed that's just right." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}You'll get glass in your hair." },
    { do: 'say', who: 'bramble', text: "{grin}Five minutes..." },
    // The hills breathe out, and the hollow breathes up under him.
    { do: 'sound', name: 'hillBreath' },
    { do: 'quake', amount: 0.8, seconds: 0.9 },
    { do: 'wait', seconds: 0.6 },
    { do: 'sound', name: 'updraft' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 15 }, arc: 22, pace: 20, ease: 'both' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 16 }, fast: true },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: "{scared}...It BREATHED on me." },
    { do: 'say', who: 'bramble', text: "{scared}Ves. Something was lying here." },
    { do: 'wait', seconds: 0.6 },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: "{surprised}For a long time. ...And it's still warm." },
    { do: 'camera', ease: 'both' },
  ],
};
