// PIM'S HOLLOW (draft, 23 November 2026): up out of the bellows into a warm hollow (el_pims_hollow, the
// trigger at row 13). Pim, a sand skink, and her tomato plant, the one green thing for miles. Short: she's
// a shopkeeper, and the rest of what she has to say is under TALK at her stall (text/shops/pims_stall.txt).
// (27 Nov 2026) Pim is in it now (the actor takes her place at her door): she looks up, and Bramble makes a
// dash for the tomato and is stopped dead. Walks keep to x 12-15, rows 6-12.
export const PIMS_HOLLOW = {
  id: 'pims_hollow',
  room: 'el_pims_hollow',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 14, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 14, y: 14, portrait: 'bramble', plays: 'bramble' },
    { id: 'pim', look: 'prop:el_pim', x: 12, y: 6, plays: 'pims_stall', animation: 'el_pim', speed: 0.32 },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 13, y: 11 }, pace: 44 },
    { do: 'walk', who: 'ves', to: { x: 12, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 12 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'pim', dir: 'right' },
    { do: 'say', text: "The gully opens into a round hollow under an overhang of rock, out of the wind. It's warm, the way a kitchen is warm." },
    { do: 'say', text: "There's a hut. There's a kettle on. And by the door, in a pot, there's something green." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}GREEN! Ves! It's GREEN!" },
    // Off he goes at it.
    { do: 'walk', who: 'bramble', to: { x: 15, y: 7 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'pim', at: 'bramble' },
    { do: 'act', who: 'pim', act: 'hop' },
    { do: 'say', text: "A small sand skink in a big leather apron looks up from the plant, a lens on a string halfway to her eye." },
    { do: 'say', text: "\"Oh! Customers.\" She lets the lens drop. \"Don't touch the tomato. Everybody wants to touch the tomato.\"" },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 14, y: 9 }, ease: 'out', pace: 50 },
    { do: 'face', who: 'bramble', at: 'pim' },
    { do: 'say', who: 'bramble', text: "{sheepish}I wasn't going to touch it." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}He was going to touch it." },
    { do: 'face', who: 'pim', dir: 'down' },
    { do: 'act', who: 'pim', act: 'nod' },
    { do: 'say', text: "\"Pim,\" says the skink. \"I trade. Mind the kettle.\"" },
  ],
};
