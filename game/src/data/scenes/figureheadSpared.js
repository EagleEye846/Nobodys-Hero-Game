// FIGUREHEAD SPARED (DRAFT): the fight ended by talking (ship_figurehead_perch). She lets go of her wish (that the night would never end),
// hears the ship's name for the first time, lets her hand fall. Ves (20,6) and Bramble (20,8) stand on the bowsprit. The hero never speaks.
// (2026-11-22, draft) She tells her own story (calm, figurehead_wake_calm): nobody explains her for her; Ves and Bramble only react. Then she takes
// the star out of her tiara and gives it to you (`give star_shard_wreck`), and keeps the empty band (figurehead_wake_dark).
// Wording for review: notes/docs/fairweather-story-draft-2026-11-22.md.
export const FIGUREHEAD_SPARED = {
  id: 'figurehead_spared',
  room: 'ship_figurehead_perch',
  once: true,

  actors: [
    { id: 'figurehead', look: 'anim:figurehead_wake_calm', animation: 'figurehead_wake_calm', speed: 0.9, x: 24.5, y: 8, plays: 'figurehead', centered: true },
    { id: 'ves', look: 'prop:vesper_stand', x: 20, y: 6, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 20, y: 8, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music', song: 'ghostShip' },
    { do: 'camera', to: { x: 24, y: 6 } },
    { do: 'wait', seconds: 1 },
    // Her story, in her own words (draft).
    { do: 'say', who: 'figurehead', text: '...It\'s quiet. I\'d forgotten quiet.' },
    { do: 'say', who: 'figurehead', text: 'I was never a second glance, dear. I was the bit at the front. Every wave, I took it first, and nobody turned round.' },
    { do: 'say', who: 'figurehead', text: 'Then a star came down and landed in my hair, and for one night the whole ship looked at me.' },
    { do: 'say', who: 'figurehead', text: 'I wished it would go on. It did. ...They all went home anyway.' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'creak' },
    { do: 'say', who: 'figurehead', text: 'Here. Take the star. I\'ll keep the crown. A girl should have something.' },
    { do: 'sound', name: 'shimmer' },
    { do: 'animate', who: 'figurehead', animation: 'figurehead_wake_dark', speed: 0.9 },
    { do: 'say', wields: 'fallen_star', text: 'She lifts the star out of the front of her tiara and puts it in your hand. It is warm, and humming a note the sword knows.' },
    { do: 'say', unarmed: 'fallen_star', text: 'She lifts the star out of the front of her tiara and puts it in your hand. It is warm, and humming very faintly.' },
    { do: 'give', item: 'star_shard_wreck' },
    // (draft) She sends them off dressed: the wrap, and the parasol for Ves.
    { do: 'say', who: 'figurehead', text: 'And the wrap, dear. A guest should never leave without something to keep off the rain.' },
    { do: 'give', item: 'madams_evening_wrap' },
    { do: 'give', item: 'fairweather_parasol' },
    // (draft, 23 Nov 2026) The guardian's Notch Charm.
    { do: 'say', who: 'figurehead', text: 'And my dance card. Every dance is spoken for but the last one. Keep that one for me.' },
    { do: 'give', item: 'notch_fairweather' },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', who: 'bramble', text: '{awed}She gave it to us.' },
    { do: 'say', who: 'ves', text: '{laughing}And kept the crown. Good for her.' },
    { do: 'leave', who: 'figurehead', instant: true },
    { do: 'camera' },
  ],
};
// (draft) 2026-11-14: Ves's and Bramble's lines and moods rewritten (they guess, they don't explain).
// (draft) 2026-11-22: her story in her own words; Ves and Bramble only react.
