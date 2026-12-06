// THE FIRST GREEN (draft, 24 November 2026): chapter 6's last scene, "Home again", on the old common out
// past the pot garden (home_first_green), the day after the Cinderwyrm. As planned (chapter-6-plan.md:
// "quiet; back in the town, the green coming back, a new lead; no cliffhanger, no answers"):
//   - The common has come up green in the night. Mr Sallow has been out since first light, counting.
//   - Midge is on the common on her tray, looking up. If she has the kite back (kite_comes_home), she
//     flies Highflyer over the green (Patrick, 23 Nov: spared, it comes home and Midge flies it at the
//     end; beaten, she flies it mended). Bramble's bell is NOT rung (kept for later).
//   - All day the town comes out to look. At dusk, far off past the ash, fireworks go up, pink and gold,
//     too far to hear; nobody in Hearth knows anybody out that way (chapter-7-plan.md, "Where it starts":
//     the lead into chapter 7). Tomorrow, maybe.
//   - The end of the chapter: its card (text/chapter_end_ash.txt), and you play on here (`stay`, like the
//     end of chapter 5). The credits roll first ("Ash on Our Boots", creditsAshTheme.js; text/credits_ash.txt).
// Three scenes share the steps below:
//   the_first_green        the ending, without the kite (the kite isn't home, or was never found)
//   the_first_green_kite   the ending, with Midge flying the kite
//   kite_over_the_green    the kite came home only after the ending: Midge flies it now (no ending)
// Walks keep to x 1-12, rows 7-10. Sallow stands at (14,11), Midge sits on her tray at (20,12) by the old
// tree (22,8); the kite goes up to (19,4), over the wall and clear of the tree, and flies there on its string (the actor's `flies`). No monsters. The hero
// never speaks.
// (27 Nov 2026, draft) A little more life: Midge hops up with the kite, Sallow nods, Bramble bounces at
// "Tomorrow?", and the kite is lifted into view (a short fade), not popped in.

const ACTORS = () => [
  { id: 'sallow', look: 'prop:hd_sallow', x: 14, y: 11, plays: 'hearth_gardener' },
  { id: 'midge', look: 'prop:hd_midge', x: 20, y: 12, plays: 'hearth_midge' },
  { id: 'kite', look: 'anim:gh_kite_dark', animation: 'gh_kite_dark', speed: 0.3, x: 20, y: 12, hidden: true, front: true,
    // (draft, 5 Dec 2026) Really flying: drifting in the wind up over the wall, clear of the tree, on a string to Midge's paws.
    flies: { amp: 12, tether: { x: 20.3, y: 12.6 } } },
  { id: 'line', look: 'prop:hm_kite_line', x: 21, y: 12, hidden: true },
  { id: 'ves', look: 'prop:vesper_stand', x: 1, y: 8, portrait: 'vesper', plays: 'vesper' },
  { id: 'bramble', look: 'prop:bramble_stand', x: 1, y: 9, portrait: 'bramble', plays: 'bramble' },
];

// In from the pot garden's new cut, and the green.
const ARRIVE = () => [
  { do: 'walk', who: 'player', to: { x: 8, y: 8 }, pace: 44, wait: false },
  { do: 'walk', who: 'ves', to: { x: 7, y: 7 }, wait: false },
  { do: 'walk', who: 'bramble', to: { x: 7, y: 9 } },
  { do: 'face', who: 'player', dir: 'right' },
  { do: 'face', who: 'ves', dir: 'right' },
  { do: 'face', who: 'bramble', dir: 'right' },
  { do: 'camera', to: { x: 17, y: 10 } },
];

// The kite goes up over the green. Spared, it talks; beaten, it's mended and only flies.
const KITE_FLIES = () => [
  { do: 'say', text: "Midge has the kite across her knees and Gran-gran's reel in her paws." },
  { do: 'act', who: 'midge', act: 'hop' },
  { do: 'say', who: 'midge', text: "It's come. The green. So now we fly it." },
  { do: 'appear', who: 'kite', at: { x: 20, y: 12 }, seconds: 0.4 },
  { do: 'sound', name: 'whoosh' },
  { do: 'say', text: 'She holds it up into the wind off the drifts, and lets it go, and pays the string out, very neatly.' },
  { do: 'walk', who: 'kite', to: { x: 19, y: 9 }, pace: 22 },
  { do: 'walk', who: 'kite', to: { x: 19, y: 4 }, pace: 16 },
  { do: 'camera', to: { x: 18, y: 8 } },
  // Spared: it can see.
  { do: 'say', who: 'kite', after: 'highflyer_spared', text: "...It's green. All of it. I can see it all from up here." },
  { do: 'say', who: 'midge', after: 'highflyer_spared', text: 'You can come down whenever you want, now.' },
  { do: 'say', who: 'kite', after: 'highflyer_spared', text: '...I know. Not yet, though.' },
  // Beaten: mended, and quiet, and up.
  { do: 'say', until: 'highflyer_spared', text: 'It goes up a bit crooked, with a patch on its sail and a splint on one stick. Then it finds the wind, and stays.' },
  { do: 'say', who: 'midge', until: 'highflyer_spared', text: 'See? Mended.' },
  { do: 'say', who: 'ves', text: "{smile}...It's good at staying up." },
];

// The common, the green, and Sallow counting it.
const THE_GREEN = () => [
  { do: 'say', text: "Out past the pot garden, where the wind comes over the drifts, the ash has worn thin. And all across the old common, through the grey, it's coming up green." },
  { do: 'emote', who: 'bramble', emote: '!' },
  { do: 'say', who: 'bramble', text: "{awed}...It's EVERYWHERE." },
  { do: 'walk', who: 'bramble', to: { x: 12, y: 10 }, pace: 70 },
  { do: 'face', who: 'sallow', at: 'bramble' },
  { do: 'say', who: 'sallow', text: '"Came up in the night. All of it at once. I\'ve been out since first light, counting."' },
  { do: 'say', who: 'sallow', text: '"I got to four thousand and something and lost my place."' },
  { do: 'act', who: 'bramble', act: 'crouch' },
  { do: 'say', who: 'bramble', text: '{glee}Four thousand and ONE.' },
  { do: 'act', who: 'bramble', act: 'stand' },
  { do: 'walk', who: 'ves', to: { x: 10, y: 8 } },
  { do: 'say', who: 'ves', text: '{smile}Well. It took its time.' },
  { do: 'act', who: 'sallow', act: 'nod' },
  { do: 'say', who: 'sallow', text: '"Things worth growing do."' },
  { do: 'face', who: 'ves', dir: 'right' },
];

// All day, and into the evening: the far fireworks, the lead on, and the end of the chapter.
const DUSK = () => [
  { do: 'wait', seconds: 0.6 },
  { do: 'say', text: 'Nobody goes back to work. All morning, one at a time, Hearth comes out through the cut to stand on the common and look at it.' },
  // (draft, 4 Dec 2026) The gate board: the number written bigger, for the first time.
  { do: 'say', text: 'Tamp comes out last, with chalk down his smock. He has been at the board by the gate.' },
  { do: 'say', text: 'He rubbed the number out and wrote it again, he says. Bigger. He had to go and find more chalk.' },
  { do: 'say', text: 'By evening the smoke has gone thin enough to see a long way.' },
  { do: 'face', who: 'player', dir: 'up' },
  { do: 'face', who: 'ves', dir: 'up' },
  { do: 'face', who: 'bramble', dir: 'up' },
  { do: 'music', song: null },
  { do: 'stage', tilt: 0.32, seconds: 6 },
  { do: 'wait', seconds: 5.4 },
  { do: 'stage', fireworks: true },
  { do: 'wait', seconds: 3.2 },
  { do: 'say', text: 'Far off, past the ash, past the edge of everything you can see, something goes up into the dusk and opens. Pink. Then gold.' },
  { do: 'say', text: "It's too far away to hear." },
  { do: 'say', who: 'bramble', text: "{surprised}...What's THAT?" },
  { do: 'say', who: 'sallow', text: '"Don\'t know. Nobody lives out that way. Nobody I know of."' },
  { do: 'say', who: 'ves', text: "{smile}Well. Somebody out there's having a nice evening." },
  { do: 'act', who: 'bramble', act: 'bounce' },
  { do: 'say', who: 'bramble', text: '{glee}Can we go and see? Tomorrow?' },
  { do: 'say', who: 'ves', text: "{smile}Tomorrow. Tonight we're standing on grass." },
  { do: 'wait', seconds: 3.5 },
  { do: 'stage', dim: 1, seconds: 3 },
  { do: 'wait', seconds: 3.2 },
  { do: 'stage', fireworks: false },
  // The card, and on here on the common (like the end of chapter 5: the chapter counts as beaten and you
  // play on in it). (draft) The credits first: "Ash on Our Boots" and its cards.
  { do: 'end_chapter', chapter: 6, stay: true, credits: { song: 'creditsAsh', text: 'credits_ash.txt' }, card: 'chapter_end_ash.txt', room: 'home_first_green', spawn: { x: 8, y: 8 } },
];

export const THE_FIRST_GREEN = {
  id: 'the_first_green',
  room: 'home_first_green',
  once: true,
  actors: ACTORS(),
  steps: [
    ...ARRIVE(),
    ...THE_GREEN(),
    // Midge, without the kite: looking up, the way she always is.
    { do: 'say', text: 'By the old tree, Midge is sitting on her tray in the grass, looking up, the way she always is.' },
    { do: 'say', who: 'midge', text: "Shh. I'm looking." },
    ...DUSK(),
  ],
};

export const THE_FIRST_GREEN_KITE = {
  id: 'the_first_green_kite',
  room: 'home_first_green',
  once: true,
  actors: ACTORS(),
  steps: [
    ...ARRIVE(),
    ...THE_GREEN(),
    { do: 'say', text: 'By the old tree, Midge is sitting on her tray in the grass, looking up, the way she always is.' },
    ...KITE_FLIES(),
    ...DUSK(),
  ],
};

// The kite came home after the chapter ended: the green has waited for it. No dusk, no card.
export const KITE_OVER_THE_GREEN = {
  id: 'kite_over_the_green',
  room: 'home_first_green',
  once: true,
  actors: ACTORS(),
  steps: [
    ...ARRIVE(),
    { do: 'say', text: 'Midge has come out through the cut onto the common, with her tray, and the kite, and the reel.' },
    ...KITE_FLIES(),
    { do: 'camera' },
  ],
};
