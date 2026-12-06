// THE SMITH'S LESSON (draft, 22 November 2026): Hettie's forge (hearth_smithy), the first time down
// the steps. Hettie Flint, the badger smith, at her anvil: five even blows and a rest, like sweeping
// a step. She sees the Fallen Star and says what every smith says of it, in her own words (a sword
// out of a story). Then she shows the hero how this fire has been kept for a hundred years: you
// don't feed it, you bank it, bury it in its own ash, and in the morning it's there. The hero banks
// the forge and she opens it again. This is when the hero's CINDER branch grows (`requires:
// 'smiths_lesson'` in src/data/skills.js).
// Walks: the three come down off the landing to row 8 (7..11); the hero goes on up to the forge
// (9,5), beside her at the anvil (11,4). The hero never speaks.
// (27 Nov 2026, draft) More life in the long lesson: Bramble wilts in the heat and jumps when the fire comes
// back; Hettie shakes her head at feeding, nods at the end; Ves turns to Bramble for her joke.
export const SMITHS_LESSON = {
  id: 'smiths_lesson',
  room: 'hearth_smithy',
  once: true,

  actors: [
    // She stays at her anvil (her shop prop: the actor steps into its place, hammer and all).
    { id: 'hettie', look: 'prop:hd_hettie_forge', x: 11, y: 4, portrait: 'hettie_smith', plays: 'hearth_smithy' },
    { id: 'ves', look: 'prop:vesper_stand', x: 10, y: 11, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 8, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 11, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 7, y: 8 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 9, y: 8 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'sound', name: 'forgeHitHeavy' },
    { do: 'wait', seconds: 0.7 },
    { do: 'sound', name: 'forgeHitHeavy' },
    { do: 'wait', seconds: 0.7 },
    { do: 'sound', name: 'forgeHitHeavy' },
    { do: 'say', text: "The smith at the anvil is a badger, broad and low, the stripes on her face gone grey at the snout. She doesn't look up. Five blows. A rest. Five blows." },
    { do: 'say', who: 'hettie', text: "{gruff}Shut the door. The fire doesn't like a draught. Nor do I." },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'say', who: 'bramble', text: "{awed}It's SO hot in here." },
    { do: 'face', who: 'hettie', at: 'bramble' },
    { do: 'say', who: 'hettie', text: "{stern}It's a forge." },
    { do: 'wait', seconds: 0.6 },
    // The sword (only the Fallen Star: 27 Nov 2026).
    { do: 'say', wields: 'fallen_star', text: "She sets the hammer down. Her eyes have gone to the sword at your side." },
    { do: 'face', who: 'hettie', at: 'player', wields: 'fallen_star' },
    { do: 'act', who: 'hettie', act: 'startle', wields: 'fallen_star' },
    { do: 'say', wields: 'fallen_star', who: 'hettie', text: "{surprised}...Let me see that." },
    // (draft, 29 Nov 2026) Bramble edges in to see what she sees.
    { do: 'walk', who: 'bramble', to: { x: 8, y: 7 }, pace: 14, wait: false, wields: 'fallen_star' },
    { do: 'say', wields: 'fallen_star', text: "You hold it out. She doesn't take it. She looks at it for a long time, the way you'd look at somebody you knew once, a long way off." },
    { do: 'act', who: 'hettie', act: 'look', wields: 'fallen_star' },
    { do: 'say', wields: 'fallen_star', who: 'hettie', text: "{thinking}That's not a sword. That's a story somebody forgot to finish." },
    { do: 'face', who: 'bramble', at: 'hettie', wields: 'fallen_star' },
    { do: 'say', wields: 'fallen_star', who: 'bramble', text: "{surprised}Is that good?" },
    { do: 'face', who: 'hettie', at: 'bramble', wields: 'fallen_star' },
    { do: 'say', wields: 'fallen_star', who: 'hettie', text: "{gruff}It's a lot of work." },
    // He edges back out of the heat.
    { do: 'walk', who: 'bramble', to: { x: 7, y: 8 }, pace: 14, wait: false, wields: 'fallen_star' },
    // The lesson.
    { do: 'face', who: 'hettie', at: 'player' },
    { do: 'say', who: 'hettie', text: "{stern}You. The quiet one. Come here." },
    { do: 'walk', who: 'player', to: { x: 9, y: 5 }, pace: 36 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'say', who: 'hettie', text: "{stern}This fire's not been out in a hundred years. Not once. Not the night it all burned, not since." },
    { do: 'say', who: 'hettie', text: "{gruff}You know how you keep a fire a hundred years?" },
    { do: 'wait', seconds: 1.2 },
    { do: 'act', who: 'hettie', act: 'shake' },
    { do: 'say', who: 'hettie', text: "{gruff}You don't feed it. Any fool can feed a fire. You bank it." },
    { do: 'music', song: null },
    { do: 'say', text: "She puts a little shovel in your hands. You rake the grey ash over the coals, all of it, until there's no red anywhere and the forge looks as dead as everything else for a hundred miles." },
    { do: 'sound', name: 'settle' },
    { do: 'wait', seconds: 1.6 },
    { do: 'say', text: "It's very quiet." },
    { do: 'emote', who: 'bramble', emote: '...' },
    { do: 'wait', seconds: 1 },
    { do: 'say', text: "Then she rakes it open again with one stroke, and there it is underneath, red, the same as it ever was. Brighter." },
    { do: 'sound', name: 'forgeFlare' },
    { do: 'quake', amount: 0.6, seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'music', song: 'forge' },
    { do: 'act', who: 'hettie', act: 'nod' },
    { do: 'say', who: 'hettie', text: "{smile}Buried in its own ash. And it keeps." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}I'm going to start saying that about Bramble." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{proud}Thank you!" },
    { do: 'say', who: 'hettie', text: "{gruff}Go on, then. Mind the steps." },
    { do: 'sound', name: 'shimmer' },
    { do: 'say', text: "You have learned how a fire is kept.\n\nA new branch has grown on the skill tree: CINDER, for you." },
  ],
};

// HETTIE CALLS YOU IN (draft, 5 Dec 2026): so nobody goes through Hearth without the smith's lesson (the hero's CINDER
// branch grows in it). In the swept street, the band right across at x 27 (rows 6-11), between the cut and the
// smithy's door, after Ferris on the barrel. A hammer rings out of the open door, five blows and a rest, and a voice
// out of the heat tells you to come in. Ves takes it as meant for them. You go in, and come down onto the band across
// the forge (row 10), so smiths_lesson plays straight away; her first words there ("Shut the door") answer this.
// Not once you've had the lesson, nor once you're out of Hearth. No monsters in the street. Walks: to her door (30,6).
export const HETTIE_CALLS_YOU_IN = {
  id: 'hettie_calls_you_in',
  room: 'hearth_swept_street',
  once: true,

  actors: [
    // Only her voice, from inside: she's at her anvil.
    { id: 'hettie', look: 'prop:hd_hettie_forge', x: 30, y: 5, portrait: 'hettie_smith', hidden: true },
    { id: 'ves', look: 'prop:vesper_stand', x: 26, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 25, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'sound', name: 'forgeHitHeavy' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'forgeHitHeavy' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'forgeHitHeavy' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'forgeHitHeavy' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'forgeHitHeavy' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'camera', to: { x: 30, y: 6 }, ease: 'both' },
    { do: 'say', text: "Out of a low open door comes a wave of heat, and the ring of a hammer. Five blows. A rest. Five blows." },
    { do: 'say', who: 'hettie', text: "{gruff}You three in the road. Stop gawping at my door and come in." },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: "{scared}...Is she talking to US?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}There's nobody else in the road, Bramble." },
    { do: 'camera', ease: 'both' },
    { do: 'walk', who: 'ves', to: { x: 29, y: 7 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 28, y: 7 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 30, y: 6 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'goto', room: 'hearth_smithy', spawn: { x: 9, y: 10 } },
  ],
};
