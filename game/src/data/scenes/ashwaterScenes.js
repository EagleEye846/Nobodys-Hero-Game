// THE ASHWATER's scenes (chapter 6, area 6; draft, 24 November 2026). Short ones: the first sight of the river,
// the knight's wading poles (marks only: nobody says whose), Mother Lugg at her ferry, Ves at the drowned chapel,
// the head of the gorge, Cinderford across the meadows, and the eel house (the secret). Nobody in them knows
// anything they haven't seen. Each says which tiles its walks keep to (clear of the room's monsters).
// (27 November 2026) Fewer forced scenes: the chapel, the gorge, the meadows and the eel house are OPTIONAL now,
// played by pressing Z on the thing they're about, each with something that happens in it. Still forced, on the
// way in: the river below, the wading poles and the ferry. A prop-played scene marks itself seen (`sees`).

// THE FALLING ROAD (rv_falling_road, the trigger across the first bend at row 7, x 26-32). Walks keep to x 28-31,
// rows 5-8; the soot gull is on the second run (row 11).
export const ASHWATER_BELOW = {
  id: 'ashwater_below',
  room: 'rv_falling_road',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 29, y: 5, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 30, y: 5, portrait: 'bramble', plays: 'bramble' },
    // (draft, 29 Nov 2026, P2) The pebble Bramble throws at the river (it falls a long way short).
    { id: 'pebble', look: 'prop:rv_pebble', x: 31, y: 8, hidden: true },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 30, y: 8 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 28, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 31, y: 8 } },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'camera', to: { x: 18, y: 18 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "The slope falls away under the bend, and there at the foot of it all, running the length of the valley, is a river." },
    { do: 'say', text: "It's grey. It's slow. It's the colour of everything else out here. But it's moving, and it makes the sound water makes, and after the hush of the camps the sound is enormous." },
    { do: 'camera' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}WATER! Ves, it's WAT..." },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'say', who: 'bramble', text: "{surprised}...It's grey." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}It's still water. Mostly." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}Can you drink it?" },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: "{bored}Can you chew it?" },
    // (draft, 29 Nov 2026, P2) No words: he picks up a pebble and throws it at the river, as hard as he can. It
    // lands on the next bend down, bounces twice and stops. He looks at it. Ves looks at him.
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'appear', who: 'pebble', at: { x: 31, y: 8 }, instant: true },
    { do: 'act', who: 'bramble', act: 'lunge', wait: false },
    { do: 'toss', who: 'pebble', to: { x: 30, y: 10 }, height: 30, bounces: 2 },
    { do: 'sound', name: 'clack' },
    { do: 'wait', seconds: 0.5 },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', text: "Down the valley the road follows the bank, out of sight." },
  ],
};

// THE WADING PLACE (rv_wading_poles, the trigger a band across the bank at x 16, rows 12-16). Walks keep to x 17-19,
// rows 12-14; the otters are at x 9-12 and 26-32, the ashling at x 33-36.
export const THE_WADING_POLES = {
  id: 'the_wading_poles',
  room: 'rv_wading_poles',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 16, y: 14, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 17, y: 15, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 18, y: 13 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 17, y: 13 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 19, y: 13 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 18, y: 9 } },
    { do: 'say', text: "Across the river from bank to bank stands a line of tall poles, grey as old bone, split along their length. Rings of lichen go up them. They're the oldest wood in the valley." },
    { do: 'say', text: "They stand out in the slurry a long stride apart. A very long stride." },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 12 }, pace: 34 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{determined}I can't even reach the first one. And I'm on the BANK." },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: "{surprised}Somebody waded across here, holding on to those. Somebody with legs up to here." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{grin}A giant!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}Or somebody very tall who didn't want to wait for a ferry." },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', text: "High on each pole there's a notch, cut at the height a hand would hold on. Nobody has cut any lower ones." },
    { do: 'camera' },
    { do: 'walk', who: 'bramble', to: { x: 19, y: 13 }, pace: 34 },
  ],
};

// THE FERRY STEPS (rv_ferry_steps, the trigger a band across the steps at row 6, x 1-22). Mother Lugg at the foot of
// the steps (x 9, row 7; the actor takes her place). Walks keep to x 11-13, rows 6-7. No monsters in the room.
export const THE_FERRY = {
  id: 'the_ferry',
  room: 'rv_ferry_steps',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 11, y: 5, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 13, y: 5, portrait: 'bramble', plays: 'bramble' },
    { id: 'lugg', look: 'prop:rv_lugg', x: 9, y: 7, plays: 'lugg_ferry', animation: 'rv_lugg', speed: 0.3 },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 12, y: 7 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 11, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 6 } },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', text: "At the foot of the steps there's a plank landing, a little house up on stilts over it, and a raft tied up with a patched sail. On the bottom step sits a water vole in a waxed coat and a man's flat cap, chewing a pipe with nothing in it." },
    { do: 'face', who: 'lugg', dir: 'right' },
    { do: 'say', text: "\"Ferry,\" she says, before anybody can ask. \"Twopence. Same as always.\"" },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}A FERRY! We..." },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'say', who: 'bramble', text: "{sheepish}...haven't got twopence." },
    { do: 'face', who: 'lugg', dir: 'down' },
    { do: 'act', who: 'lugg', act: 'sigh' },
    { do: 'say', text: "\"Nobody has. Nobody's crossed in years.\" She looks at the raft. \"Still. You keep the ferry, or it isn't a ferry.\"" },
    // (draft, 29 Nov 2026, P2) Ves goes down to the edge of the landing for a look at the raft and its limp sail.
    { do: 'walk', who: 'ves', to: { x: 11, y: 7 }, pace: 34 },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: "{thinking}There's no wind. How does it go?" },
    { do: 'face', who: 'lugg', dir: 'right' },
    { do: 'act', who: 'lugg', act: 'look' },
    { do: 'say', text: "\"It doesn't. Not since.\" The vole looks at Ves's umbrella for a long moment, and then at Ves. \"That's a big brolly.\"" },
    { do: 'face', who: 'ves', at: 'lugg' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{smile}...It is, isn't it." },
    { do: 'act', who: 'lugg', act: 'nod' },
    { do: 'act', who: 'lugg', act: 'lunge' },
    { do: 'say', text: "\"Lugg. Mother Lugg, they called my mother, and now they call me it.\" She points the pipe at the step. \"Food's there if you want it. Mind the pike. Don't stand up in the boat.\"" },
    { do: 'walk', who: 'ves', to: { x: 11, y: 6 }, pace: 34 },
  ],
};

// THE DROWNED CHAPEL (optional: Z on the chapel in the river, 14,9). Ves stands at the water's edge; Bramble prays to
// it on her behalf, and gets an answer. Walks keep to x 14-16, rows 10-11. No monsters here.
export const THE_DROWNED_CHAPEL = {
  id: 'the_drowned_chapel',
  room: 'rv_drowned_chapel',
  once: true,
  sees: ['the_drowned_chapel'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 16, y: 13, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 17, y: 13, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 16, y: 11 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'walk', who: 'ves', to: { x: 14, y: 10 }, pace: 30, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 11 }, pace: 34 },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 14, y: 8 } },
    { do: 'say', text: "Out in the river a chapel stands sunk to its eaves, its tower leaning hard. Its door is under the slurry to the lintel." },
    { do: 'wait', seconds: 1.4 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}Ves?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}Don't look at me like that. I'm not going to pray at it." },
    { do: 'say', who: 'bramble', text: "{grin}I'll do it, then." },
    // He kneels at the edge and puts his hands together, very seriously.
    { do: 'walk', who: 'bramble', to: { x: 15, y: 10 }, pace: 34 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'bramble', text: "{determined}Dear chapel. Please can Ves be a bit less bossy. Thank you." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'thunk' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', text: "Something taps him smartly on the top of the head. It's the handle of an umbrella." },
    { do: 'say', who: 'ves', text: "{sly}Answered." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{sheepish}...That was quick." },
    { do: 'camera' },
  ],
};

// THE GORGE RUN (optional: Z on the reeds at the lip of the head ledge, 4,3). Nobody can hear a thing over the
// water. Walks keep to the ledge, x 1-4, rows 2-4. No monsters.
export const THE_GORGE = {
  id: 'the_gorge',
  room: 'rv_gorge_run',
  once: true,
  sees: ['the_gorge'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 1, y: 2, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 3, y: 3, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 3, y: 3 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 2, y: 2 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 4 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 12, y: 7 } },
    { do: 'say', text: "Here the river goes into the gorge, squeezed between walls of rock, and turns white. The noise is like nothing else in the valley." },
    { do: 'camera' },
    // (draft, 28 Nov 2026) The wind never stops here (the room's `gorgeWind`), and the scene throws in gusts of its
    // own (`gust`: the roar swells, the view jolts): every shout goes up against one. The shouted lines shake.
    { do: 'gust', strength: 0.8, seconds: 2.4 },
    { do: 'say', who: 'bramble', text: "{surprised}It's ANGRY.", shake: true },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'say', who: 'ves', text: "{thinking}What?" },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'gust', strength: 0.7, seconds: 2.2 },
    { do: 'say', who: 'bramble', text: "{shout}I SAID, IT'S ANGRY!", shake: true },
    { do: 'say', who: 'ves', text: "{bored}IT'S IN A HURRY. THAT'S DIFFERENT.", shake: true },
    { do: 'act', who: 'bramble', act: 'lunge' },
    // The big one, right under his WHAT?: his hair whipped flat, and Ves gets her umbrella down and hangs on to it.
    { do: 'gust', strength: 1, seconds: 3.4 },
    { do: 'animate', who: 'ves', animation: 'ves_brace', speed: 0.22, once: true },
    { do: 'wait', seconds: 0.35 },
    { do: 'say', who: 'bramble', text: "{grin}WHAT?", shake: true },
    { do: 'animate', who: 'ves' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', text: "Another of Lugg's ferries swings in the pool under the ledge, tied to a post." },
  ],
};

// THE WATER MEADOWS (optional: Z on the skyline over the meadows, 27,2). Bramble leans out for a better look at the
// town until he falls over. Walks keep to x 27-30, rows 3-4. The furzepig is at x 3-9 and the otters at x 29-36,
// row 13.
export const CINDERFORD_AHEAD = {
  id: 'cinderford_ahead',
  room: 'rv_ford_meadows',
  once: true,
  sees: ['cinderford_ahead'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 25, y: 4, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 25, y: 5, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 29, y: 4 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 30, y: 3 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 28, y: 3 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 29, y: 4 } },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "Over the meadows, past the last channel, a town climbs the slope by the river: spires and gables and chimneys, far bigger than Hearth, black against the grey." },
    { do: 'say', text: "Not one of them has a roof." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}A TOWN! A big one!" },
    { do: 'say', who: 'bramble', text: "{thinking}...Is anybody in it?" },
    // He leans out to see. And further. And further.
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'wait', seconds: 0.3 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'walk', who: 'bramble', to: { x: 27, y: 4 }, ease: 'in', arc: 5, pace: 50 },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{sly}No smoke from any of the chimneys. I looked. Standing up." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{worried}Maybe they're having a lie-in." },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{smile}Maybe. Let's go and knock." },
    { do: 'camera' },
  ],
};

// THE EEL HOUSE (the secret; optional: Z on the eel traps, 11,3). Bramble puts his arm in a trap and something takes
// hold. Walks keep to x 10-12, rows 4-6. No monsters.
export const THE_EEL_HOUSE = {
  id: 'the_eel_house',
  room: 'rv_eel_house',
  once: true,
  sees: ['the_eel_house'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 8, y: 7, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 10, y: 7, portrait: 'bramble', plays: 'bramble' },
    // What comes out of the trap on the end of his arm (shown only then).
    { id: 'boot', look: 'prop:cl6_boot', x: 11, y: 4, hidden: true },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 12, y: 5 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 10, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 4 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "Eel traps, stacked against the brick, wicker and mended. The little vault smells of river and old tar." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}It's a HOUSE. For EELS." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}It's a cellar, Bramble." },
    { do: 'say', who: 'bramble', text: "{grin}For EELS." },
    // He puts his arm in a trap to see. Something takes hold.
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'squish' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: "{scared}Something's GOT me! Ves, it's GOT me!", shake: true },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'appear', who: 'boot', at: { x: 11, y: 4 }, instant: true },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 5 }, ease: 'out', arc: 4, pace: 60, wait: false },
    { do: 'toss', who: 'boot', to: { x: 13, y: 6 }, height: 24, bounces: 2 },
    { do: 'sound', name: 'thud' },
    { do: 'say', text: "Out of the trap comes Bramble's arm, and on the end of it an old boot, which lets go and bounces off across the floor." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{laughing}An eel. A big one." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{sheepish}...It was very strong, for a boot." },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'say', text: "On a peg in the brick hang a set of oilskins and a sou'wester, with a card pinned to them." },
  ],
};
