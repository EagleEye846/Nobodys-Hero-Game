// INTO THE KILNWORKS (draft, 24 November 2026): the clay road (kw_clay_road, the trigger at x 5, rows 5-13).
// The road out of Cinderford drops into a cutting of red clay, and over the bank the works' chimneys stand
// up out of the flats like a burnt wood. Where the wind has had the ash off, the ground is red: the first
// colour in miles that isn't grey or fire. Walks keep to x 3-10, rows 8-10 (the brickbat is at x 22-30).
export const INTO_THE_KILNWORKS = {
  id: 'into_the_kilnworks',
  room: 'kw_clay_road',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 3, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 3, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 9, y: 9 }, pace: 44 },
    { do: 'walk', who: 'ves', to: { x: 8, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 10 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'camera', to: { x: 20, y: 5 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "The road drops off the edge of the town into a cutting of red clay. Over the bank, chimneys: dozens of them, standing up out of the flats like a burnt wood." },
    { do: 'camera' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}Look at all the CHIMNEYS!" },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'act', who: 'ves', act: 'crouch' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'ves', text: "{surprised}...The ground's red. Look." },
    { do: 'act', who: 'ves', act: 'stand' },
    { do: 'say', text: "Where the wind has had the ash off, the clay underneath is red as a brick. It's the first colour in miles that isn't grey or fire." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'say', who: 'bramble', text: "{grin}It's like walking on a roof." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}Whatever they made here, they made a lot of it." },
  ],
};
