// BRAMBLE LETS US IN (draft, 27 November 2026): Thimble's cellar, hearth_cellar_row. The moment Bramble
// has dug out the coal chute (hd_soft_drift at 15,6: its `digScene`), he squeezes in through it, there's a
// thump or two and a clatter of jars from inside, and he lifts the bar and opens the door (18,6) from the
// inside to let the other two in. Afterwards the door stands open for good (the open door is
// `after: 'bramble_lets_us_in'` in hearthCellarRow.js; the shut one goes).
// (28 Nov 2026) Thimble's is a real house now (hd_thimble_house) with a kitchen inside
// (hearth_thimbles_kitchen): the bar is in there, so it's only heard, and the scene ends with Bramble
// going back in and the party following him through the open door into the kitchen, where the jam,
// the bar and the spider are waiting. An older save that dug the chute before this scene existed plays
// it on Z at the dug chute (digging.js).
// Walks: Bramble up to the chute (15,7) and in (15,6); out of the door from (18,5), behind the house's
// front, to (18,7) on the step; back in to (18,5). Ves stays by you on the street, then steps to the
// door. No monsters (a town). The hero never speaks.
export const BRAMBLE_LETS_US_IN = {
  id: 'bramble_lets_us_in',
  room: 'hearth_cellar_row',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 13, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 15, y: 7, portrait: 'bramble', plays: 'bramble' },
    // The door, shut, then open (the room's own takes its place).
    { id: 'door0', look: 'prop:hd_cellar_door', x: 18, y: 6, centered: true, plays: 'cellar_door' },
    { id: 'door1', look: 'prop:hd_cellar_door_open', x: 18.5, y: 6, hidden: true },
  ],

  steps: [
    { do: 'walk', who: 'bramble', to: { x: 15, y: 7 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'walk', who: 'ves', to: { x: 13, y: 8 }, wait: false },
    { do: 'say', text: 'The hole in the chute is exactly Bramble-sized. Bramble looks at it. Then at you. Then at the hole.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{determined}I'll go in and let you in." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}Mind the spider.' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'bramble', text: '{scared}...You said that on purpose.' },
    // In he goes: head first, a wriggle, and the boots last.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 6.5 }, pace: 10 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 6 }, pace: 8, wait: false },
    { do: 'leave', who: 'bramble', seconds: 0.7 },
    { do: 'wait', seconds: 0.8 },
    // Inside: the noises of somebody small in a dark cellar.
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 0.4, seconds: 0.2 },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'clink' },
    { do: 'wait', seconds: 0.3 },
    { do: 'sound', name: 'clink' },
    { do: 'say', text: 'A thump. A clatter of jars. A longer thump.' },
    { do: 'say', who: 'bramble', text: "{worried}(I'm all right! It's only the jam!)" },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'bramble', text: "{surprised}(...There's no spider.)" },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'bramble', text: "{scared}(...There's a LITTLE spider.)" },
    { do: 'say', who: 'ves', text: '{bored}The door, Bramble.' },
    // The bar comes up on the other side (a creak, and a thud as he drops it), and the door swings in.
    { do: 'sound', name: 'creak' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'thud' },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'door' },
    { do: 'appear', who: 'door1', instant: true },
    { do: 'leave', who: 'door0', instant: true },
    { do: 'appear', who: 'bramble', at: { x: 18, y: 5 }, seconds: 0.4 },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 7 }, pace: 40 },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{proud}Come in! Mind the step. Mind the jam.' },
    { do: 'say', text: 'He has jam on one ear. Nobody tells him.' },
    // He trots back in; Ves goes after him; and you follow them in.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 5 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 18, y: 8 }, pace: 40 },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'walk', who: 'ves', to: { x: 18, y: 5.5 }, pace: 40 },
    { do: 'sound', name: 'door' },
    { do: 'goto', room: 'hearth_thimbles_kitchen', spawn: { x: 6, y: 9 } },
  ],
};
