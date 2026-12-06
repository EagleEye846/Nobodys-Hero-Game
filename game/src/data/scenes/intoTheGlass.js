// INTO THE GLASS (draft, 23 November 2026): through the cleft behind Pim's hollow, into the glass hollow where
// the star came down (gh_hollow_rim, the trigger at row 20, x 14-17, once). The star detour's first room.
// Ves says it plainly here, for everyone: whatever's up there, it's done before the cave (the last-chance
// warning, as the earlier guardians have). Nobody explains the glass or the spire: they guess.
// Walks keep to x 13-17, rows 15-21 (the ashling patrols x 8-12 row 18; the gull x 22-28).
export const INTO_THE_GLASS = {
  id: 'into_the_glass',
  room: 'gh_hollow_rim',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 14, y: 21, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 16, y: 21, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 15, y: 15 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 14, y: 16 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 16 } },
    { do: 'camera', to: { x: 15, y: 14 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'The cleft opens out, and the ground under your boots goes smooth, and warm, and green.' },
    { do: 'say', text: 'A bowl of glass. The floor, the walls, the slope up to the rim: all of it glass, as if somebody had poured it and let it set.' },
    // (27 Nov 2026) Bramble taps the floor with a knuckle. It goes tink.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'clink' },
    { do: 'wait', seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{awed}It's a BOTTLE. We're inside a bottle." },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: '{thinking}...Something very hot did this. A long time ago.' },
    // (Only with the sword: it has hummed all the way here, starPull.js.)
    { do: 'say', wields: 'fallen_star', text: 'At your side, the Fallen Star hums. Not at the hollow. When you look up, it hums louder.' },
    { do: 'camera', to: { x: 17, y: 6 } },
    { do: 'sound', name: 'whoosh' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'In the back wall stands a tube of glass as wide as a house, going straight up into the smoke. A hot wind roars up the inside of it.' },
    { do: 'camera', to: { x: 15, y: 14 } },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{grin}Is it a chimney? For the whole world?' },
    { do: 'face', who: 'ves', at: 'player' },
    // The last-chance warning (draft).
    { do: 'say', who: 'ves', text: "{determined}Listen. Whatever's up that, we do it now, before the cave. I'm not walking back past that tomato twice." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: '{surprised}What cave?' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{bored}There's always a cave." },
    { do: 'camera' },
  ],
};
