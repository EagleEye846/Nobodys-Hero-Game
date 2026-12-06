// HOT AIR (draft, 24 November 2026; made optional 27 November 2026): Z on the stack of bricks left at the back of
// the hot kiln's loading ledge (kw_hot_kiln, 23,3), once the kiln's heat has taken you up there, hand in hand
// under Ves's umbrella, like the mountain's old geysers. Bramble wants to go again, leans out over the heat, and
// a spark comes up with it. No monsters on the ledge (the wobblepot is at row 13).
export const HOT_AIR = {
  id: 'hot_air',
  room: 'kw_hot_kiln',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the bricks' Z goes back to their own words.
  sees: ['hot_air'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 15, y: 4, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 17, y: 5, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 22, y: 4 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 21, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 23, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{glee}AGAIN! Can we do it AGAIN?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{laughing}It's the mountain all over again. Only it smells of toast." },
    // He leans out over the edge of the ledge, into the heat.
    { do: 'walk', who: 'bramble', to: { x: 23, y: 6 }, pace: 34 },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'camera', to: { x: 17, y: 7 } },
    { do: 'say', text: "Below, the little kiln roars, and its heat goes up past the ledge in a shimmer, carrying sparks." },
    { do: 'camera' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{thinking}...It smells of toast up close, too." },
    { do: 'emote', who: 'ves', emote: '!' },
    { do: 'say', who: 'ves', text: "{surprised}That's your sleeve." },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'sound', name: 'whoosh' },
    { do: 'say', text: "A spark has come up with the heat and settled on Bramble's cuff, and his cuff is smoking." },
    { do: 'walk', who: 'ves', to: { x: 22, y: 6 }, fast: true },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'thud' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{sheepish}...Thank you." },
    { do: 'say', who: 'ves', text: "{grin}Light a fire, open the brolly, put Bramble out. I could get used to this." },
  ],
};
