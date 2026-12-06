// A HUNDRED YEARS (draft, 22 November 2026): the moment Bramble digs the right mound in the old
// square (hearth_old_square, the linden's foot on the clock side: its `digScene`), a tin box. The children of Hearth
// buried it the summer before the fire, TO BE OPENED IN 100 YEARS, and it is about that. Three
// letters: Wren Pell, seven (Old Nan Pell at the inn: wren_reads, if you take them to her); Tom
// Ashby, who wanted to be a smith like Mrs Flint (Haw sweeps the Ashbys' step at the north trench);
// and the schoolmistress. Nobody explains anything; the letters are read and that's all. The song
// drops out for them and comes back after. You keep the letters (gear hundred_year_letters).
// Ves and Bramble step back off the hole (22,9 and 23,10). The hero never speaks.
export const HUNDRED_YEARS = {
  id: 'hundred_years',
  room: 'hearth_old_square',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 22, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 23, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    // (They step back from the hole, so the box has the ground to itself.)
    { do: 'walk', who: 'ves', to: { x: 22, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 23, y: 10 } },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', who: 'bramble', text: "{surprised}There's something HARD. It's... a tin! A tin box!" },
    { do: 'music', song: null },
    { do: 'say', text: "The tin is dented and the picture on its lid has nearly gone. Under it, in white letters a child painted very carefully: TO BE OPENED IN 100 YEARS." },
    { do: 'say', who: 'bramble', text: "{awed}...How long ago was the picture?" },
    { do: 'say', who: 'ves', text: "{thoughtful}About that." },
    { do: 'wait', seconds: 1 },
    { do: 'sound', name: 'clack' },
    { do: 'say', text: "The lid comes off with a squeak. Inside, folded small and dry, are letters." },
    { do: 'sound', name: 'page' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "Dear whoever,\n\nMy name is Wren Pell and I am seven. When you read this I will be a hundred and seven, which is very old.\n\nIs the linden still there? Is it still green?\n\nI hope you have a dog.\n\nLove from Wren" },
    { do: 'sound', name: 'page' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "Dear person in the future,\n\nI am Tom Ashby. I am going to be a smith like Mrs Flint. She lets me do the bellows.\n\nIf you need a sword I will make you one, if I am still alive, which I will be, probably.\n\nTom" },
    { do: 'sound', name: 'page' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "To Hearth, a hundred years on.\n\nThe children asked me what to write. I said: write down what you love, so whoever finds it knows what we were.\n\nLook after the linden.\n\nA. Holt, schoolmistress" },
    { do: 'wait', seconds: 2 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', who: 'bramble', text: "{sad}...It isn't still green." },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'ves', text: "{sad}No." },
    { do: 'wait', seconds: 1 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{determined}Wren Pell. Tom Ashby. Somebody in this town will know those names." },
    { do: 'give', item: 'hundred_year_letters' },
    { do: 'music', song: 'hearth' },
  ],
};
