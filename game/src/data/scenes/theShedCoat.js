// THE SHED COAT (draft, 24 November 2026; made optional 27 November 2026): Z on the shed skin hung over the
// slot (bh_shed_skin, the tent at 13,11). Bramble is sure it's a coat and jumps to touch it, and can't
// reach; Ves gusts him up under it. Walks stay in the slot (x 14-17, rows 8-12): you to (14,10), Ves to (17,10),
// Bramble to (15,11); the puffscale is in the low valley's west end.
export const THE_SHED_COAT = {
  id: 'the_shed_coat',
  room: 'bh_shed_skin',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the "!" copy of the tent goes (`until`).
  sees: ['the_shed_coat'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 16, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 14, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 14, y: 10 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 17, y: 10 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 11 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', text: "Over the slot, from one standing rock to the other, something grey hangs like a tent, thin as paper. All over it are the ghosts of scales." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: "{glee}It's a COAT! A giant's coat!" },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{determined}I can nearly... touch it..." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}Hold still." },
    // Her umbrella opens under him, and up he goes.
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'updraft' },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 11 }, arc: 26, pace: 16, ease: 'both' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'sound', name: 'land' },
    { do: 'say', who: 'bramble', text: "{surprised}It's WARM. And it's all crackly. And it smells of... feet." },
    { do: 'say', who: 'ves', text: "{smile}It's a skin. Something grew out of it." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{worried}...Grew out of it into WHAT?" },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{bored}Into something with bigger feet. Keep walking." },
  ],
};
