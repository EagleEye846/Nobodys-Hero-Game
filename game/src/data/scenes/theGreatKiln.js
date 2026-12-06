// THE GREAT KILN (draft, 24 November 2026; made optional 27 November 2026): Z on the great grate in the middle of
// the works' biggest kiln (kw_great_kiln, 15,11). A dome of black brick open at the top to the sky; four cold
// fire-mouths in their niches round the wall; the firebox's last coal still smouldering by the arch. Bramble
// shouts HELLO and it comes back; Ves only whispers, and the dome likes her better. No monsters. Walks keep to
// x 13-17, rows 12-13.
export const THE_GREAT_KILN = {
  id: 'the_great_kiln',
  room: 'kw_great_kiln',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the grate's Z goes back to its own words.
  sees: ['the_great_kiln'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 14, y: 14, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 16, y: 14, portrait: 'bramble', plays: 'bramble' },
    // (draft, 29 Nov 2026, P2) A bit of the broken crown, shaken loose by Ves's echo.
    { id: 'shard', look: 'prop:kw_shards_b', x: 18, y: 8, hidden: true },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 15, y: 13 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 13, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 15, y: 9 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "Inside, the kiln is a dome of black brick you could stand a house in. At the very top the crown has fallen in, and a round of grey sky looks down." },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', who: 'bramble', text: "{shout}HELLO!" },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: "...hello... llo..." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}It does it BACK!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{sly}Watch." },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', who: 'ves', text: "{smile}hello." },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'boom' },
    { do: 'quake', amount: 0.8, seconds: 0.4, wait: false },
    { do: 'appear', who: 'shard', at: { x: 18, y: 8 }, instant: true },
    { do: 'toss', who: 'shard', to: { x: 18, y: 10 }, height: 6, bounces: 2 },
    { do: 'sound', name: 'clack' },
    { do: 'say', text: "...HELLO... HELLO... Hello..." },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{scared}It likes you BETTER." },
    { do: 'say', who: 'ves', text: "{laughing}Everybody does." },
    { do: 'camera' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{grin}...There's still a coal going. By the door." },
  ],
};
