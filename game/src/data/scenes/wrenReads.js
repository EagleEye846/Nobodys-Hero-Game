// WREN READS (draft, 22 November 2026): the Banked Fire (hearth_inn), walking in with the letters from
// under the linden (gear hundred_year_letters, from hundred_years). Old Nan Pell, by the fire, sees
// the paper, and asks; and it's her own letter, from when she was seven. Her name is Wren. The piano
// song goes quiet for it. Restraint: she says very little, and so do they.
// Old Nan stays in her chair (her prop, 4,5, the actor standing in); the three walk up the gap at
// column 9 (between the two tables) and across row 6 to the fire, so nobody goes through the
// tables or the chair (27 Nov 2026). The hero never speaks.
export const WREN_READS = {
  id: 'wren_reads',
  room: 'hearth_inn',
  once: true,

  actors: [
    { id: 'nan', look: 'prop:hd_nan_pell', x: 4, y: 5, plays: 'old_nan_pell' },
    { id: 'ves', look: 'prop:vesper_stand', x: 8, y: 11, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 10, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    // Single file up the gap between the tables, then along row 6 to the fire: you first (nearest her
    // chair), Bramble, then Ves, so nobody walks through anybody.
    { do: 'walk', who: 'player', via: [{ x: 9, y: 11 }, { x: 9, y: 6 }], to: { x: 4, y: 6 }, pace: 52, wait: false },
    { do: 'wait', seconds: 0.5 },
    { do: 'walk', who: 'bramble', via: [{ x: 9, y: 11 }, { x: 9, y: 6 }], to: { x: 5, y: 6 }, wait: false },
    { do: 'wait', seconds: 0.5 },
    { do: 'walk', who: 'ves', via: [{ x: 9, y: 11 }, { x: 9, y: 6 }], to: { x: 6, y: 6 } },
    { do: 'wait', seconds: 0.6 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'say', who: 'nan', text: '"What have you got there, dear? Letters. Old ones..."' },
    { do: 'music', song: null },
    { do: 'say', text: "You hold out the first one. She takes it in both hands, close to the fire, and the needles go down in her lap." },
    { do: 'wait', seconds: 1.6 },
    { do: 'say', who: 'nan', text: '"...Oh."' },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', who: 'nan', text: '"That\'s my writing. That\'s my writing when I was seven."' },
    { do: 'say', who: 'nan', text: '"Wren Pell. Nobody\'s called me Wren in a very long time."' },
    { do: 'wait', seconds: 1 },
    { do: 'say', who: 'nan', text: '"\'I hope you have a dog.\'"' },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', who: 'nan', text: '"...I\'d forgotten the dog. I wanted a dog so much."' },
    { do: 'wait', seconds: 1.2 },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: "{crying}I'm not crying. It's the ash." },
    { do: 'walk', who: 'ves', to: { x: 6, y: 5.6 }, pace: 20 },
    { do: 'face', who: 'ves', at: 'nan' },
    { do: 'say', who: 'ves', text: "{tender}...We'll find you a dog." },
    { do: 'act', who: 'nan', act: 'nod' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'nan', text: '"Keep them, dear. Keep them for me. Read them to somebody, now and then. That\'s what they were for."' },
    { do: 'say', text: "She gives the letter back, and picks up the needles again. Knit one, purl one. The scarf for the linden goes on getting longer." },
    { do: 'music', song: 'hearthInn' },
  ],
};
