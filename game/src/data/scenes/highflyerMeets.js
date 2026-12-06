// HIGHFLYER MEETS (draft, 23 November 2026): the star guardian of chapter 6 (gh_spire_lip, the trigger at row 15,
// x 6-23, once, only with Gran-gran's reel and all three bows: kite_reel, kite_bow_ribbon, kite_bow_sock,
// kite_bow_pinafore). Ves ties the bows along Midge's new string; the string goes up the hot wind; the kite
// snatches it ("A STRING! Somebody's HOLDING me!") and hauls itself down to the lip. Then the fight: enemy
// highflyer (song kiteBattle), spared = highflyer_spared, defeated = highflyer_beaten.
// Actors: `kite` stands in for the kite in the sky (the room's prop, cast kite_high), its art the overworld
// kite (src/data/art/highflyer.js, GH_KITE_*). The hero never speaks. Ves and Bramble react; neither explains.
// Walks keep to x 12-16, rows 15-17.
export const HIGHFLYER_MEETS = {
  id: 'highflyer_meets',
  room: 'gh_spire_lip',
  once: true,

  actors: [
    { id: 'kite', look: 'anim:gh_kite_fly', animation: 'gh_kite_fly', speed: 0.22, x: 14, y: 3, plays: 'kite_high' },
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 16, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 16, y: 16, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    // (27 Nov 2026) All three come up to the lip together.
    { do: 'walk', who: 'player', to: { x: 14, y: 15 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 12, y: 15 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 15 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "Bramble holds up the three bows, and Ves ties them along the new string on Gran-gran's reel, a hand's length apart, with big careful knots." },
    { do: 'act', who: 'bramble', act: 'bounce', wait: false },
    { do: 'act', who: 'ves', act: 'crouch' },
    { do: 'sound', name: 'rustle' },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'ves', act: 'stand' },
    { do: 'say', who: 'ves', text: '{determined}There. Now it can see them coming.' },
    { do: 'camera', to: { x: 14, y: 6 } },
    { do: 'say', text: 'You let the string go up the hot wind. It climbs and climbs, the bows snapping out along it one by one, up past the lip, up into the sky.' },
    { do: 'sound', name: 'whoosh' },
    { do: 'wait', seconds: 1.2 },
    // It snatches the string.
    { do: 'animate', who: 'kite', animation: 'gh_kite_haul', speed: 0.12 },
    { do: 'sound', name: 'whoosh' },
    { do: 'quake', amount: 0.6, seconds: 0.3 },
    { do: 'say', who: 'kite', text: "A STRING! Somebody's HOLDING me!" },
    // It hauls itself down to the lip, flustered, and looks down past you, and doesn't like it.
    { do: 'walk', who: 'kite', to: { x: 14, y: 9 }, pace: 70 },
    { do: 'animate', who: 'kite', animation: 'gh_kite_scared', speed: 0.16 },
    { do: 'wait', seconds: 0.7 },
    { do: 'camera', to: { x: 14, y: 13 } },
    { do: 'walk', who: 'kite', to: { x: 14, y: 11 }, pace: 36 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'animate', who: 'kite', animation: 'gh_kite_fly', speed: 0.16 },
    { do: 'say', who: 'kite', text: "LOOK! Look, you're HOLDING it! Watch this one!" },
    { do: 'sound', name: 'whoosh' },
    { do: 'say', who: 'bramble', text: '{awed}It TALKS.' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: '{surprised}...Of course it talks. Why wouldn\'t it talk.' },
    { do: 'say', wields: 'fallen_star', text: 'At your side, the Fallen Star is ringing like a struck glass. Where the kite\'s sticks cross, a star rings back.' },
    // (draft, 2 Dec 2026, Patrick: what it wants, before the fight.) It's playing a game: stay up till she comes back.
    // Coming down means the game's over. It wished for it on the star. It never says who "she" is (that's for after).
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{grin}Come on down! We brought your bows back!" },
    { do: 'animate', who: 'kite', animation: 'gh_kite_scared', speed: 0.16 },
    { do: 'walk', who: 'kite', to: { x: 14, y: 9 }, pace: 40 },
    { do: 'say', who: 'kite', text: 'DOWN? No. No no no. Not down.' },
    { do: 'say', who: 'kite', text: "If I come down, the game's OVER. You stay up till she comes back. That's the rule. That's the WHOLE game." },
    { do: 'animate', who: 'kite', animation: 'gh_kite_fly', speed: 0.16 },
    { do: 'say', who: 'kite', text: "And I'm WINNING! All the way since summer! Nobody's ever stayed up that long. Not birds. Not anybody." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{thoughtful}...Till who comes back?' },
    { do: 'sound', name: 'shimmer' },
    { do: 'say', who: 'kite', text: "I found a shiny bit in the glass, and I wished on it. Stay up, stay up, stay up. So I can't come down. Not even a little bit." },
    { do: 'walk', who: 'kite', to: { x: 14, y: 11 }, pace: 60 },
    { do: 'quake', amount: 0.4, seconds: 0.25 },
    { do: 'say', who: 'kite', text: "But you can PLAY! You hold the string, and I go HIGHER. Higher than the smoke!" },
    { do: 'say', who: 'kite', text: 'Are you watching? You have to WATCH.' },
    { do: 'camera' },
    { do: 'battle', enemy: 'highflyer', who: 'kite', still: true, spared: 'highflyer_spared', defeated: 'highflyer_beaten' },
  ],
};
