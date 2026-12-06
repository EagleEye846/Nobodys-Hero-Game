// FIGUREHEAD BEATEN (DRAFT): the fight won by force (ship_figurehead_perch). The pink goes out of the cracks, then the white; she stops laughing in
// the middle of a breath, her wish (that the night would never end) breaks, and the east goes a shade paler. Ves (20,6) and Bramble (20,8) stand on the bowsprit.
// (2026-11-17) Then she sinks back into the sea, and her bracket stays empty (the room's empty-bow prop, cast figurehead_bow). The hero never speaks.
// (2026-11-22, draft) She tells her own story before she goes (spent, the tiara knocked askew: figurehead_wake_spent): nobody explains her for her;
// Ves and Bramble only react to what they've heard. Then the star-tiara slips off her carved hair, you catch it, and the star comes loose in your hand
// (`give star_shard_wreck`). She goes back under with no tiara (figurehead_wake_bare, figurehead_wake_sink); the brace she tore her arm out of stays
// broken on the spar (figurehead_wake_gone). Wording for review: notes/docs/fairweather-story-draft-2026-11-22.md.
export const FIGUREHEAD_BEATEN = {
  id: 'figurehead_beaten',
  room: 'ship_figurehead_perch',
  once: true,

  actors: [
    { id: 'figurehead', look: 'anim:figurehead_wake_spent', animation: 'figurehead_wake_spent', speed: 0.9, x: 24.5, y: 8, plays: 'figurehead', centered: true },
    { id: 'bow', look: 'anim:figurehead_wake_gone', animation: 'figurehead_wake_gone', speed: 0.7, x: 24.5, y: 8, plays: 'figurehead_bow', centered: true, hidden: true },
    { id: 'ves', look: 'prop:vesper_stand', x: 20, y: 6, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 20, y: 8, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music', song: 'ghostShip' },
    { do: 'camera', to: { x: 24, y: 6 } },
    { do: 'wait', seconds: 1 },
    // Her story, in her own words (draft).
    { do: 'say', who: 'figurehead', text: 'Oh. ...Is that the curtain?' },
    { do: 'say', who: 'figurehead', text: 'I was never a second glance, dear. Gilt and a smile, out at the front where the spray goes. Nobody turns round to look at the figurehead.' },
    { do: 'say', who: 'figurehead', text: 'Then a star came down in my hair, and for one night every eye on the ship was on me.' },
    { do: 'say', who: 'figurehead', text: 'So I wished the night would never end. ...Wishes are terribly literal.' },
    { do: 'say', who: 'figurehead', text: 'You stayed to the end, though. Nobody ever stays to the end.' },
    { do: 'wait', seconds: 0.6 },
    // The tiara slips off, and the light goes out of her.
    { do: 'sound', name: 'shimmer' },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_bare', speed: 0.9 },
    { do: 'stage', haze: 0.4, seconds: 2 },
    { do: 'say', wields: 'fallen_star', text: 'Her tiara slides off her carved hair. You catch it, and the star set in it comes loose in your palm, warm, humming a note the sword knows.' },
    { do: 'say', unarmed: 'fallen_star', text: 'Her tiara slides off her carved hair. You catch it, and the star set in it comes loose in your palm, warm, and humming very faintly.' },
    { do: 'give', item: 'star_shard_wreck' },
    // (draft) The gown's good half and the parasol from the stage wreck.
    { do: 'say', text: 'Her gown has come away from the carving, silk the colour of the last dance, and a lace parasol lies under the ruined stage. You take both.' },
    { do: 'give', item: 'madams_evening_wrap' },
    { do: 'give', item: 'fairweather_parasol' },
    // (draft, 23 Nov 2026) The guardian's Notch Charm.
    { do: 'say', text: 'Hanging off the parasol\'s handle by a ribbon: her dance card, in brass. Every dance is spoken for but the last, and there\'s a notch cut beside it.' },
    { do: 'give', item: 'notch_fairweather' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', text: 'Out past the bowsprit, low over the sea, the sky has gone a shade paler.' },
    { do: 'say', who: 'bramble', text: '{sad}...I\'d have looked. Twice.' },
    { do: 'say', who: 'ves', text: '{smile}Second glance. ...She\'s got mine.' },
    // She goes back under: off her bracket, into the sea, slow.
    { do: 'camera', to: { x: 24, y: 6 } },
    { do: 'appear', who: 'bow', instant: true },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_sink', speed: 0.5 },
    { do: 'sink', who: 'figurehead', depth: 0, line: 8, fade: 70 },
    { do: 'sound', name: 'shipGroan' },
    { do: 'sink', who: 'figurehead', depth: 104, seconds: 5 },
    { do: 'wait', seconds: 4 },
    { do: 'sound', name: 'splash' },
    { do: 'wait', seconds: 1.2 },
    { do: 'leave', who: 'figurehead', instant: true },
    { do: 'camera' },
  ],
};
// (draft) 2026-11-14: Ves's and Bramble's lines and moods rewritten (they guess, they don't explain).
// (draft) 2026-11-22: her story in her own words; Ves and Bramble only react.
