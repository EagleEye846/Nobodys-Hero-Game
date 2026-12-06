// THE NORTH TRENCH (draft, 22 November 2026): going up the north trench (hearth_north_trench) the
// first time. The town's warning about the north. Haw, the old heron who watches it, comes down off
// his tower to meet you. He doesn't say "dragon" (nobody in Hearth does: "It's polite not to").
// He says what they see: the clouds over the north go orange, some winter
// nights, like something breathing on them from underneath; a mark on the board for every night.
// Everybody with a sword goes north. Sweep your step before you go. Nobody says what burned the land.
// Walks: the three come up to row 14 (7..9); Haw comes down from the tower's foot (10,10) to (10,12).
// After the scene he stays where he stopped (his prop, 10,12, after the_north_trench). The hero never speaks.
// (draft, 4 Dec 2026) Haw gives the chapter its aim here: the marks on his board are closer together every
// year, the rope has been moved in twice in his life, and he asks for a look: "If it can be put out, put it out."
// (27 Nov 2026, draft) More life in Haw's talk: he looks up at the north when he talks about the clouds, shakes
// his head at "what breathes", nods at the swords; Bramble shivers; Ves steps up a pace (7,14) to answer him.
export const THE_NORTH_TRENCH = {
  id: 'the_north_trench',
  room: 'hearth_north_trench',
  once: true,

  actors: [
    { id: 'haw', look: 'prop:hd_haw', x: 10, y: 10, animation: 'hd_haw', speed: 0.6 },
    { id: 'ves', look: 'prop:vesper_stand', x: 7, y: 21, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 9, y: 21, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 7, y: 15 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 9, y: 15 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 8, y: 14 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 8, y: 9 } },
    { do: 'say', text: "The trench goes on north, deeper and narrower. At the top of it the digging stops at a rope. By a tower made of doors, an old heron in a long coat is looking at the sky." },
    { do: 'walk', who: 'haw', to: { x: 10, y: 12 }, pace: 18 },
    { do: 'say', who: 'haw', text: '"That\'s far enough for the dig. We stopped there. Somebody had to say where."' },
    { do: 'say', who: 'haw', text: '"North of the rope it\'s the fields, under all that. Past the fields, they say, old camps. Past the camps it goes red."' },
    { do: 'face', who: 'haw', dir: 'up' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'haw', text: '"Some nights in winter the clouds up there go orange. Bright orange, gold at the edges. Like something\'s breathing on them from underneath."' },
    { do: 'face', who: 'haw', dir: 'left' },
    { do: 'say', text: "He looks at the board by the tower, scratched all over in fives." },
    { do: 'say', who: 'haw', text: '"A mark for every night."' },
    // (draft, 4 Dec 2026) What's at risk: the marks closer together, and the rope moved in twice.
    { do: 'say', who: 'haw', text: '"Look at the fives. Used to be a winter between them. Look at this year."' },
    { do: 'say', text: "This year's marks are crowded into the last corner of the board, one against the next." },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: "{scared}...What breathes like that?" },
    { do: 'face', who: 'haw', at: 'bramble' },
    { do: 'act', who: 'haw', act: 'shake' },
    { do: 'say', who: 'haw', text: '"We don\'t say. It\'s polite not to."' },
    { do: 'wait', seconds: 0.6 },
    { do: 'face', who: 'haw', dir: 'up' },
    { do: 'say', who: 'haw', text: '"We moved the rope in when I was a boy. We moved it in again when I was a father."' },
    { do: 'say', who: 'haw', text: '"I\'d like not to move it."' },
    { do: 'wait', seconds: 1 },
    { do: 'walk', who: 'ves', to: { x: 7, y: 14 }, pace: 30 },
    { do: 'face', who: 'ves', at: 'haw' },
    { do: 'say', who: 'ves', text: "{determined}We're going that way." },
    { do: 'face', who: 'haw', at: 'ves' },
    { do: 'act', who: 'haw', act: 'nod' },
    { do: 'say', who: 'haw', text: '"Course you are. The ones with swords always go north."' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'haw', text: '"Whatever\'s up there breathing, it\'s waking. Go and look. If it can be put out, put it out."' },
    { do: 'say', who: 'haw', text: '"If it can\'t, come back and tell us, and we\'ll dig faster."' },
    { do: 'say', who: 'ves', text: "{determined}We'll put it out. Bramble's got a bucket." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{worried}...I haven't got a bucket." },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', who: 'haw', text: '"Sweep your step before you go. So it\'s swept when you come back."' },
    { do: 'camera' },
  ],
};
