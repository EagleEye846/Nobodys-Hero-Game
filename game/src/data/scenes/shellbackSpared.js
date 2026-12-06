// SHELLBACK SPARED (draft, 24 November 2026): you admired its scale, and the old hermit crab in the hermit's
// pool (sr_hermits_pool) lowers its claws. It won't say thank you, but it flicks you a claw tip it moulted
// (Shellback's Claw Tip) and settles back into its scale to watch you go. Marks shellback_done. The crab is
// the room's prop with `cast: 'shell'` (sr_shellback); the actor takes its place. (The hero never speaks.)
export const SHELLBACK_SPARED = {
  id: 'shellback_spared',
  room: 'sr_hermits_pool',
  once: true,
  sees: ['shellback_done'],

  actors: [
    { id: 'shell', look: 'anim:shellback_ow_stand', x: 13, y: 8, plays: 'shell', centered: true, animation: 'shellback_ow_stand', speed: 0.2 },
    { id: 'ves', look: 'prop:vesper_stand', x: 20, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 20, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: 'The old crab lowers its claws, one and then the other, very slowly. It looks at you a long time, with both eyes, separately.' },
    { do: 'say', who: 'shell', text: '"...Hmph. You\'ve got manners. Nobody out here\'s got manners."' },
    { do: 'animate', who: 'shell', animation: 'shellback_ow_settle', speed: 0.2, once: true, seconds: 1.8 },
    { do: 'sound', name: 'clack' },
    { do: 'say', text: 'It rummages about inside its scale and flicks something out onto the rock at your feet: the tip of a claw it moulted. It\'s still warm.' },
    { do: 'give', item: 'shellback_claw' },
    { do: 'say', who: 'shell', text: '"Spare. Don\'t want it. Now GO AWAY."' },
    { do: 'say', who: 'bramble', text: '{glee}It LIKES us!' },
    { do: 'say', who: 'ves', text: '{smile}It likes the scale. We were standing near it.' },
    { do: 'animate', who: 'shell', animation: 'shellback_ow_idle', speed: 0.3 },
    { do: 'say', text: 'Shellback settles down in its pool, eyes peeping over the rim of the scale, and watches you all the way to the edge of the rock.' },
  ],
};
