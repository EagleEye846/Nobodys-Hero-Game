// SHELLBACK BEATEN (draft, 24 November 2026): the old hermit crab in the hermit's pool (sr_hermits_pool) has
// pulled right into its scale to sulk. It won't come out, it won't be moved, and it flings a claw tip it
// moulted out at you (Shellback's Claw Tip), which is either a keepsake or a way of saying go away. Marks
// shellback_done. The crab is the room's prop with `cast: 'shell'` (sr_shellback); the actor takes its
// place. (The hero never speaks.)
export const SHELLBACK_BEATEN = {
  id: 'shellback_beaten',
  room: 'sr_hermits_pool',
  once: true,
  sees: ['shellback_done'],

  actors: [
    { id: 'shell', look: 'anim:shellback_ow_idle', x: 13, y: 8, plays: 'shell', centered: true, animation: 'shellback_ow_idle', speed: 0.45 },
    { id: 'ves', look: 'prop:vesper_stand', x: 20, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 20, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: 'Shellback has pulled right into its scale. Only its two eyes peep out over the rim, very cross.' },
    { do: 'say', who: 'shell', text: '"...Not coming out. Can\'t make me. It\'s MY scale."' },
    { do: 'say', who: 'bramble', text: '{surprised}We weren\'t going to TAKE it!' },
    { do: 'say', who: 'shell', text: '"That\'s what they all say."' },
    { do: 'sound', name: 'clack' },
    { do: 'say', text: 'Something comes flying out of the scale and lands at your feet: the tip of a claw it moulted, still warm from the pool.' },
    { do: 'give', item: 'shellback_claw' },
    { do: 'say', who: 'ves', text: '{smile}I think that means goodbye.' },
    { do: 'say', who: 'shell', text: '"It means SHOO."' },
  ],
};
