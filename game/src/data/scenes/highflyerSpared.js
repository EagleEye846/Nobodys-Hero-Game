// HIGHFLYER SPARED (draft, 23 November 2026): the fight ended by talking (gh_spire_lip). The kite comes down the
// last of the string into your hands and tells its own story (nobody tells it for it). It gives up the star
// (`give star_shard_ash`), Linnet's last bow (Linnet's Ribbon) and its winding stick (the Kite-Stick Notch
// Charm), and you roll it up and take it HOME, to Midge (gear highflyer_kite; scene kite_comes_home in
// hearth_tray_run). Ves (12,15) and Bramble (16,15) stand at the lip. The hero never speaks.
// Patrick (23 Nov): spared, it comes home and Midge flies it in the chapter's last scene ("Home again", not
// built yet: see notes/docs/ch6-guardian-build-2026-11-23.md). Bramble's bell is NOT rung for it.
export const HIGHFLYER_SPARED = {
  id: 'highflyer_spared',
  room: 'gh_spire_lip',
  once: true,

  actors: [
    { id: 'kite', look: 'anim:gh_kite_calm', animation: 'gh_kite_calm', speed: 0.3, x: 14, y: 11 },
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 15, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 16, y: 15, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music' },
    { do: 'camera', to: { x: 14, y: 13 } },
    { do: 'wait', seconds: 1 },
    // Its story, in its own words (draft).
    { do: 'say', who: 'kite', text: 'She said stay up. So I stayed up.' },
    { do: 'say', who: 'kite', text: 'The hot wind took me, and she couldn\'t hold on. She shouted it all the way up. Stay up there! I\'ll come and get you!' },
    { do: 'say', who: 'kite', text: 'I came down in the glass, and there was a star there, all shiny. So I wished I could. ...And I could. I could stay up for ever.' },
    { do: 'say', who: 'kite', text: 'She didn\'t come. ...She would have. She would have if she could, wouldn\'t she.' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'bramble', text: '{sad}...She would have.' },
    { do: 'say', who: 'kite', text: '...Where are you taking me? Not down. Not the burning bit.' },
    { do: 'say', who: 'bramble', text: "{grin}Home! There's a girl with your reel. She sits on a tray and looks up all day." },
    { do: 'say', who: 'kite', text: '...Up? Looking for me?' },
    // It lets the star go.
    { do: 'sound', name: 'shimmer' },
    { do: 'animate', who: 'kite', animation: 'gh_kite_dark', speed: 0.3 },
    { do: 'say', wields: 'fallen_star', text: 'The star comes loose from the cross of its sticks and drops into your hand, warm all over, humming a note the sword knows.' },
    { do: 'say', unarmed: 'fallen_star', text: 'The star comes loose from the cross of its sticks and drops into your hand, warm all over, and humming very faintly.' },
    { do: 'give', item: 'star_shard_ash' },
    { do: 'say', who: 'kite', text: "You have that. I don't need to stay up any more." },
    { do: 'say', who: 'kite', text: 'And her ribbon. The last one on my tail. You keep it nice till we get there.' },
    { do: 'give', item: 'linnets_ribbon' },
    // (draft, 23 Nov 2026) The guardian's Notch Charm.
    { do: 'say', text: 'Tied to the very end of its tail, a short bit of stick on a loop of string, with one notch cut in it.' },
    { do: 'say', who: 'kite', text: "That's for winding. She made it. You have it." },
    { do: 'give', item: 'notch_highflyer' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', text: "You roll the kite up round its sticks, gently. It's very light. Now and then it shifts in your arms, the way a cat does." },
    { do: 'leave', who: 'kite', instant: true },
    { do: 'give', item: 'highflyer_kite' },
    { do: 'say', who: 'ves', text: "{smile}Well. That's the strangest thing I've ever carried down a tower." },
    { do: 'camera' },
  ],
};
