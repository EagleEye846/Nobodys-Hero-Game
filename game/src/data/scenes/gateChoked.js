// GATE CHOKED: the end of the Ash Road (ash_town_gate, in front of the gate, after the Heath
// Hart). The town's gate stands up out of the ash, and the ash behind it is piled to the lintel.
// (draft, 22 November 2026) Then the folk of Hearth dig you in: a shovel comes through from the
// other side, and Tamp, the old mole who digs the gate, sees the Hart's Tine and lets you in. When
// the scene ends the gate is dug through (ar_town_gate gives way to hd_gate_dug, and the door into
// hearth_gate_trench opens: both `after: 'gate_choked'` in ashTownGate.js).
// (27 Nov 2026) Animated: the three of you walk up to the arch; Bramble has a go at digging it himself
// and gets nowhere; a spade blade comes out of the ash right in front of him; the hole widens a stage at
// a time (the gate actors gate0-gate4 swap pictures: hd_gate_dig_1..3 in src/data/art/hearth.js); Tamp
// comes up out of it nose first (hd_tamp_rise) and goes back down (hd_tamp_sink); then, dug, he walks out
// of the tunnel to see you in and goes back up it. Walks: you to (29,11), Ves (27,11), Bramble (31,11)
// and up to the arch (30,10); Tamp in the tunnel mouth (30,9.1) and out to (30,10). The Hart is gone by
// now; no monsters here. The hero never speaks.
const GATE = { x: 30, y: 9 };
export const GATE_CHOKED = {
  id: 'gate_choked',
  room: 'ash_town_gate',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 27, y: 11, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 31, y: 11, portrait: 'bramble', plays: 'bramble' },
    // The gate: the room's own, then its stages, swapped in place.
    { id: 'gate0', look: 'prop:ar_town_gate', x: 29, y: 9, centered: true, plays: 'town_gate' },
    // (x 30: the middle of the gate's three tiles, where the room's gate stands.)
    { id: 'gate1', look: 'prop:hd_gate_dig_1', ...GATE, hidden: true },
    { id: 'gate2', look: 'prop:hd_gate_dig_2', ...GATE, hidden: true },
    { id: 'gate3', look: 'prop:hd_gate_dig_3', ...GATE, hidden: true },
    { id: 'gate4', look: 'prop:hd_gate_dug', ...GATE, hidden: true },
    // Tamp, coming up through the ash in the arch.
    { id: 'tamp', look: 'prop:hd_tamp', x: 30, y: 9.1, hidden: true },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 27, y: 11 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 31, y: 11 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 29, y: 11 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    // The three of you are low on the screen here: the words go at the top.
    { do: 'textbox', top: true },
    { do: 'camera', to: { x: 30, y: 9 }, ease: true },
    { do: 'say', text: 'The town\'s gate stands up out of the ash. Through the arch there\'s no street: only ash, piled to the lintel, and on up the bank past the roofs.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{surprised}There\'s a whole town under there.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}I can blow a heap off a road. I can\'t blow a town out of a hill.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{determined}Then we dig.' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: '{smile}You first.' },
    // He has a go. The ash runs back in as fast as he gets it out.
    { do: 'walk', who: 'bramble', to: { x: 30, y: 10 }, ease: 'settle' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', text: 'He digs. The ash runs back into the hole as fast as it comes out, and some of it runs into Bramble.' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'ves', text: '{laughing}Nearly there.' },
    // Something scrapes, on the other side. Then a spade blade comes out of the ash, right in front of his nose.
    { do: 'wait', seconds: 0.6 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'sound', name: 'clack' },
    { do: 'quake', amount: 0.6, seconds: 0.25 },
    { do: 'appear', who: 'gate1', instant: true },
    { do: 'leave', who: 'gate0', instant: true },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 31, y: 11 }, ease: 'out', arc: 6, pace: 70 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'A spade blade comes out through the ash in the arch, just where Bramble\'s nose was.' },
    // The hole widens; a pink nose, then a pair of round spectacles full of ash.
    { do: 'sound', name: 'crumble' },
    { do: 'quake', amount: 1, seconds: 0.3 },
    { do: 'appear', who: 'gate2', instant: true },
    { do: 'leave', who: 'gate1', instant: true },
    { do: 'appear', who: 'tamp', instant: true },
    { do: 'animate', who: 'tamp', animation: 'hd_tamp_rise', speed: 0.2, once: true, seconds: 1.1 },
    { do: 'say', text: 'After it comes a pink nose, and then a pair of round spectacles full of ash.' },
    { do: 'say', who: 'tamp', text: '"Somebody out here. Three somebodies. Nobody comes up the road."' },
    { do: 'face', who: 'ves', at: 'tamp' },
    { do: 'say', text: 'The spectacles go to the tine in your hand. The ember in its tip is still glowing.' },
    { do: 'wait', seconds: 0.7 },
    { do: 'say', who: 'tamp', text: '"...That\'s off the Hart."\n\n"He let you by? He never lets anybody by. Not in my time. Not in my dad\'s."' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: '{proud}He GAVE it to us! Well. He dropped it. At us.' },
    { do: 'say', who: 'tamp', text: '"Then you\'re let in. DELVE! Wider! We\'ve got company!"' },
    // Down he goes again, nose last, and the digging starts in earnest.
    { do: 'animate', who: 'tamp', animation: 'hd_tamp_sink', speed: 0.16, once: true, seconds: 0.9 },
    { do: 'leave', who: 'tamp', instant: true },
    { do: 'sound', name: 'stepAsh' },
    { do: 'wait', seconds: 0.35 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'quake', amount: 1.2, seconds: 0.4 },
    { do: 'sound', name: 'crumble' },
    { do: 'appear', who: 'gate3', instant: true },
    { do: 'leave', who: 'gate2', instant: true },
    { do: 'act', who: 'bramble', act: 'bounce', wait: false },
    { do: 'wait', seconds: 0.6 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'wait', seconds: 0.3 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'quake', amount: 1.5, seconds: 0.5 },
    { do: 'sound', name: 'crumble' },
    { do: 'appear', who: 'gate4', instant: true },
    { do: 'leave', who: 'gate3', instant: true },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: 'The ash in the arch heaves, and slumps, and falls in, a shovelful at a time, until there\'s a way through: crooked, shored with planks, and warm air coming out of it that smells of soup.' },
    // Tamp walks out of the tunnel, leaning on his shovel, to see you in, and goes back up it.
    { do: 'animate', who: 'tamp', animation: 'hd_tamp_dig', speed: 0.22 },
    { do: 'appear', who: 'tamp', seconds: 0.6 },
    { do: 'walk', who: 'tamp', to: { x: 30, y: 10 }, pace: 18, keep: true },
    { do: 'animate', who: 'tamp', animation: 'hd_tamp', speed: 0.4 },
    { do: 'act', who: 'tamp', act: 'nod' },
    { do: 'face', who: 'ves', at: 'tamp' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'walk', who: 'tamp', to: { x: 30, y: 9.1 }, pace: 18, keep: true },
    { do: 'leave', who: 'tamp', seconds: 0.6 },
    { do: 'camera', ease: true },
    { do: 'textbox', top: false },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}Soup.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}SOUP.' },
  ],
};
