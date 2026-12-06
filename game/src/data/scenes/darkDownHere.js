// DARK DOWN HERE (draft, 24 November 2026): the bottom of the shaft (fp_knapping_floor, you land on it at
// 7,6). The EMBER LIGHT teach. Pitch dark but for the coin of daylight above; one old prop at the foot of
// the shaft (10,4) is still smouldering in its heart. Bramble goes and takes a coal off it with his bare
// fingers, and his little circle of light is all there is (embers `handAfter` gives him the coal when this
// ends). Walks keep to x 5-10, rows 5-7; the knappers are far off east (x 14-25, rows 10-17).
export const DARK_DOWN_HERE = {
  id: 'dark_down_here',
  room: 'fp_knapping_floor',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 6, y: 6, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 8, y: 6, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 0.4, seconds: 0.2 },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', text: "The basket bumps down on the bottom. Past the little pool of daylight there's nothing at all: no walls, no floor, no way on. Just black." },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', who: 'bramble', text: "{scared}Ves. I can't see my hands." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}They're at the ends of your arms. Where you left them." },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'wait', seconds: 0.6 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: "{surprised}There's something RED over there." },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 5 }, pace: 40 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "An old timber prop, holding up the roof. Deep in its heart a seam of red breathes in and out. It has been smouldering in there for a very long time." },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'ember' },
    { do: 'say', text: "Bramble picks a coal out of it with his bare fingers, the way you'd pick a cherry. A little circle of warm light opens round him." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}LIGHT!" },
    { do: 'walk', who: 'ves', to: { x: 8, y: 6 }, pace: 40 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{surprised}...Well. Keep that lit, then." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{grin}It goes dim when I walk. It gets better near the hot ones." },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{smile}Then we walk near the hot ones." },
  ],
};
