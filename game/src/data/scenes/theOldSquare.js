// THE OLD SQUARE (draft, 22 November 2026): coming up out of Thimble's cellar into the square
// (hearth_old_square), the first time. The great bowl dug in the drift, nobody in it, the things that
// still show above the ash, and the picture on its easel (the then-and-now teach: Z on it plays
// square_then). The hero never speaks.
// (5 Dec 2026, draft) Mandatory again: it plays as you come up into the square (hearth_old_square, the band at x 3).
// (27 Nov 2026, draft) Was optional: Z on the lantern by the way in (6,9), a lit lamp in an empty square.
// Bramble calls hello into the bowl, and the bowl calls it back, which he doesn't like. Walks: Ves to (8,10),
// Bramble to (7,11), out onto the cobbles (10,11) to shout, and back behind Ves (8,11). No monsters.
export const THE_OLD_SQUARE = {
  id: 'the_old_square',
  room: 'hearth_old_square',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the lantern goes back to plain (`until`).
  sees: ['the_old_square'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 1, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 1, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    // (draft, 5 Dec 2026) Played as you come in now (the band at x 3): you go on a few steps first, so the two
    // coming up behind you don't walk through you. From the lantern it's the same, a step or two.
    { do: 'walk', who: 'player', to: { x: 9, y: 10 }, pace: 50 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'walk', who: 'ves', to: { x: 8, y: 10 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 7, y: 11 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 17, y: 9 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "Up out of the cellar, into a great round bowl dug in the drift: the old square, its sides cut in rings like the inside of a cup, its cobbles swept. Things stick up out of the ash all round it: the top of a clock tower, a stone hare's ears, the black crown of a tree." },
    { do: 'say', who: 'ves', text: "{surprised}They dug the whole square out." },
    { do: 'say', who: 'bramble', text: "{thinking}Nobody's in it, though. Somebody lit the lamp." },
    // He goes out onto the cobbles to ask.
    { do: 'walk', who: 'bramble', to: { x: 10, y: 11 }, pace: 40 },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: '{determined}HELLO?', shake: true },
    { do: 'wait', seconds: 0.4 },
    { do: 'say', text: 'The bowl gives it back to him. HELLO. Hello. hello.' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 11 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{laughing}It's only you, Bramble. Three of you." },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'wait', seconds: 0.6 },
    { do: 'camera', to: { x: 15, y: 12 } },
    { do: 'say', text: "The clock says ten past four. At the bowl's edge, on an easel under a scrap of oilcloth, somebody has set up a small painting." },
    { do: 'camera' },
  ],
};
