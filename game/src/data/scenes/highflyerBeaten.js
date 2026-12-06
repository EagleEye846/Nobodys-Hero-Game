// HIGHFLYER BEATEN (draft, 23 November 2026): the fight won by force (gh_spire_lip). The string burnt through,
// it came down rocking like a leaf, torn, on to the warm glass of the lip. Spent, it tells its own story;
// the star comes loose (`give star_shard_ash`), and the one bow still on its tail (Linnet's Ribbon), and its
// winding stick (the Kite-Stick Notch Charm). Bramble won't leave it: he rolls the torn kite up and carries
// it home anyway (gear highflyer_kite; kite_comes_home in hearth_tray_run, where Midge says she can mend it).
// Ves (12,15) and Bramble (16,15) stand at the lip. The hero never speaks.
export const HIGHFLYER_BEATEN = {
  id: 'highflyer_beaten',
  room: 'gh_spire_lip',
  once: true,

  actors: [
    { id: 'kite', look: 'anim:gh_kite_torn', animation: 'gh_kite_torn', speed: 0.5, x: 14, y: 14 },
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 15, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 16, y: 15, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music' },
    { do: 'camera', to: { x: 14, y: 13 } },
    { do: 'wait', seconds: 1.2 },
    // Its story, in its own words (draft).
    { do: 'say', who: 'kite', text: "Oh. ...Is this the ground? It's warm." },
    { do: 'say', who: 'kite', text: 'She said stay up. I stayed up and up and up.' },
    { do: 'say', who: 'kite', text: '...You tell her I stayed up.' },
    { do: 'wait', seconds: 0.6 },
    { do: 'sound', name: 'shimmer' },
    { do: 'say', wields: 'fallen_star', text: 'The star comes loose from the cross of its broken sticks and rolls into your hand, warm, humming a note the sword knows.' },
    { do: 'say', unarmed: 'fallen_star', text: 'The star comes loose from the cross of its broken sticks and rolls into your hand, warm, and humming very faintly.' },
    { do: 'give', item: 'star_shard_ash' },
    { do: 'say', text: 'One bow is still tied to the end of its tail, buttercup yellow under the ash. Under it, on the same string, a short bit of stick with one notch cut in it.' },
    { do: 'give', item: 'linnets_ribbon' },
    { do: 'give', item: 'notch_highflyer' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', who: 'bramble', text: "{sad}...We're not leaving it here." },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 14 }, pace: 30 },
    { do: 'say', text: "Bramble rolls the torn kite up round its broken sticks, very carefully, and carries it like it's asleep." },
    { do: 'leave', who: 'kite', instant: true },
    { do: 'give', item: 'highflyer_kite' },
    { do: 'say', who: 'ves', text: "{smile}...No. We're not." },
    { do: 'camera' },
  ],
};
