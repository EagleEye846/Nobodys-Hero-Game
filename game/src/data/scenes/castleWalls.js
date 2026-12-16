// THE CASTLE WALLS (chapter 7, area 13), batch A: the frozen moat, the outer wall's foot, the wall-top, the plum
// garden. Draft, 15 December 2026. Every line is (draft). The hero never speaks. Ves is dry and proud, Bramble is loud.
//
//   cw1_arrive         cw_1   on the near bank: the moat's a FLOOR; Bramble already on it, already over.
//   cw2_stone          cw_2   2.55 Stone isn't a tree: "Cracks are just branches going inwards." (then E: he climbs)
//   cw2_windlass       cw_2   at the top of the climb: the windlass, the grille half up, the peg.
//   cw3_board          cw_3   Z on the first hour-board: one clean knock (`cw_board_1`).
//   cw3_spyglass       cw_3   Z on the spyglass: south, north, down. Words over the picture.
//   cw4_meet           cw_4   the first time in: Mossop and his trees, three pots.
//   cw4_pot_a/b/c      cw_4   Z on a smudge pot: it takes.
//   cw4_stream_wakes   cw_4   all three lit: the petal stream lets go and runs, up and over the wall.
//
// The shape under the ice in cw_1 isn't a scene: you keep sliding (castleWalls.js `underIce`).

const VES = (x, y, more = {}) => ({ id: 'ves', look: 'prop:vesper_stand', x, y, portrait: 'vesper', plays: 'vesper', ...more });
const BRAMBLE = (x, y, more = {}) => ({ id: 'bramble', look: 'prop:bramble_stand', x, y, portrait: 'bramble', plays: 'bramble', ...more });
const MOSSOP = (x, y) => ({ id: 'mossop', look: 'prop:cwf_mossop', animation: 'cwf_mossop', speed: 0.4, x, y, plays: 'cw4_mossop', portrait: 'c7_mossop' });
const WORDS = (text, y = 40, more = {}) => ({ do: 'narrate', text, screen: { x: 160, y }, quiet: true, hold: 2.2, ...more });

// On the near bank.
export const CW1_ARRIVE = {
  id: 'cw1_arrive',
  room: 'cw_1',
  once: true,
  actors: [VES(19, 22), BRAMBLE(21, 22)],
  steps: [
    { do: 'face', who: 'ves', dir: 'up' }, { do: 'face', who: 'bramble', dir: 'up' }, { do: 'face', who: 'player', dir: 'up' },
    { do: 'say', text: 'The moat. Yesterday it was water.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}It's a FLOOR! Ves! They've put a floor on it!" },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: "{worried}Somebody did. I'd like to know who before I stand on it." },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 18 }, pace: 90 },
    { do: 'sound', name: 'bump' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: 'Bramble is already on it. He has also already fallen over.' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{huffy}I'm not sliding. I'll be above it. Slightly. With dignity." },
    { do: 'act', who: 'bramble', act: 'stand' },
  ],
};

// 2.55 Stone isn't a tree.
export const CW2_STONE = {
  id: 'cw2_stone',
  room: 'cw_2',
  once: true,
  actors: [VES(19, 19), BRAMBLE(21, 18)],
  steps: [
    { do: 'face', who: 'ves', dir: 'up' }, { do: 'face', who: 'bramble', dir: 'up' }, { do: 'face', who: 'player', dir: 'up' },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 17 } },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 22, y: 6 } },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', who: 'bramble', text: "{thinking}It hasn't got branches." },
    { do: 'say', who: 'ves', text: "{smile}No. Walls don't, as a rule." },
    { do: 'camera' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{determined}It's got cracks, though. Cracks are just branches going inwards." },
    { do: 'say', who: 'ves', text: '{huffy}...The dark ones, then. The shiny ones are ice, and ice is a floor, and you know how you are with floors.' },
  ],
};

// At the top of the climb: the windlass.
export const CW2_WINDLASS = {
  id: 'cw2_windlass',
  room: 'cw_2',
  once: true,
  actors: [BRAMBLE(22, 1), VES(20, 18)],
  steps: [
    { do: 'appear', who: 'bramble', at: { x: 22, y: 1 }, instant: true },
    { do: 'camera', who: 'bramble' },
    { do: 'say', text: 'He went up it. Slower than a tree. He said so, twice.' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: "{shout}There's a winder! It's all rust! I'm going to hang on it!" },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'towerCreak' },
    { do: 'quake', amount: 1, seconds: 0.8 },
    { do: 'see', id: 'cw_gate_up' },
    { do: 'camera', to: { x: 15, y: 13 } },
    { do: 'sound', name: 'creak' },
    { do: 'say', text: 'The grille grinds up as far as his weight will take it. Which is half.' },
    { do: 'camera' },
    { do: 'say', who: 'ves', text: "{smile}Half's fine. We'll duck. Don't let go until I say." },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', who: 'ves', text: "{smile}...I'm not going to say for a bit." },
    { do: 'camera', who: 'bramble' },
    { do: 'say', who: 'bramble', text: '{shout}VES!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'sound', name: 'clack' },
    { do: 'say', who: 'bramble', text: "{proud}There's a PEG! I've pegged it! It's pegged! I'm coming down the inside stairs!" },
    { do: 'leave', who: 'bramble' },
    { do: 'camera' },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', text: 'He comes down the inside stair and out under the grille, very pleased with the peg.' },
  ],
};

// The first hour-board: one clean knock. (Bodkin's rounds take it from here, later.)
export const CW3_BOARD = {
  id: 'cw3_board',
  room: 'cw_3',
  once: false,
  actors: [],
  steps: [
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'sound', name: 'knockLong' },
    { do: 'see', id: 'cw_board_1' },
    { do: 'say', text: 'You strike the board with the little mallet. One clean knock. It carries a long way along the wall, and nothing answers it.' },
  ],
};

// The spyglass: south, north, down.
export const CW3_SPYGLASS = {
  id: 'cw3_spyglass',
  room: 'cw_3',
  once: false,
  actors: [],
  steps: [
    { do: 'sound', name: 'click' },
    { do: 'camera', to: { x: 28, y: 16 } },
    WORDS('Cherrywick. They are putting it back up.', 30),
    { do: 'wait', seconds: 0.6 },
    { do: 'camera', to: { x: 30, y: 1 } },
    WORDS('The mountain. The white comes lower\nthan the trees now.', 30),
    { do: 'wait', seconds: 0.6 },
    { do: 'camera', to: { x: 26, y: 4 } },
    WORDS('The moat, like a plate.\nOne long line across it.', 30),
    { do: 'wait', seconds: 0.4 },
    { do: 'camera' },
  ],
};

// The plum garden: Mossop and his trees.
export const CW4_MEET = {
  id: 'cw4_meet',
  room: 'cw_4',
  once: true,
  actors: [MOSSOP(10, 12), VES(25, 9), BRAMBLE(25, 11)],
  steps: [
    { do: 'face', who: 'ves', dir: 'left' }, { do: 'face', who: 'bramble', dir: 'left' }, { do: 'face', who: 'player', dir: 'left' },
    { do: 'camera', who: 'mossop' },
    { do: 'say', text: 'An old hare in a straw hat, with a scarf tied over it, is wrapping a plum tree in sacking.' },
    { do: 'say', who: 'mossop', text: "{worried}Plum can take cold. Plum LIKES cold. This isn't cold, this is somebody making a point." },
    { do: 'face', who: 'mossop', dir: 'right' },
    { do: 'say', who: 'mossop', text: "{gruff}Pots want lighting. Three of 'em. I'd do it but I've one match and four opinions." },
    { do: 'say', who: 'bramble', text: "{glee}I've got LOADS of opinions!" },
    { do: 'say', who: 'mossop', text: "{gruff}Then you're no use to me either. Matches are in the pots. Charcoal too. Snow had the third one off me." },
    { do: 'camera' },
  ],
};

const POT_SCENE = (id, text) => ({
  id,
  room: 'cw_4',
  once: true,
  actors: [],
  steps: [
    { do: 'sound', name: 'flare' },
    { do: 'see', id },
    { do: 'say', text },
  ],
});
export const CW4_POT_A = POT_SCENE('cw4_pot_a', 'You strike the match in the pot. The charcoal takes. A small warm light, and the frost on the nearest blossom goes dark and wet.');
export const CW4_POT_B = POT_SCENE('cw4_pot_b', 'The second pot takes. The tree over it drips, like it has been holding its breath.');
export const CW4_POT_C = POT_SCENE('cw4_pot_c', 'The third pot takes, snow and all. It hisses about it, then gets on with it.');

// All three lit: the stream wakes.
export const CW4_STREAM_WAKES = {
  id: 'cw4_stream_wakes',
  room: 'cw_4',
  once: true,
  actors: [MOSSOP(10, 12), VES(14, 12), BRAMBLE(17, 12)],
  steps: [
    { do: 'grade', to: 'black', seconds: 0.4 },
    { do: 'appear', who: 'player', at: { x: 15, y: 12 } },
    { do: 'face', who: 'player', dir: 'up' }, { do: 'face', who: 'ves', dir: 'up' }, { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 14, y: 4 }, cut: true },
    { do: 'grade', to: 'noon', seconds: 0.6 },
    { do: 'wait', seconds: 0.8 },
    { do: 'sound', name: 'shimmer' },
    { do: 'parade', thaw: true },
    { do: 'wait', seconds: 2.6 },
    { do: 'sound', name: 'flutter' },
    { do: 'say', text: 'The petals overhead let go, one by one. Then all together, and the stream runs: up, and over the wall.' },
    { do: 'camera', who: 'mossop' },
    { do: 'face', who: 'mossop', dir: 'right' },
    { do: 'say', who: 'mossop', text: "{surprised}There she goes. Hasn't run since... well. She used to go right up over the keep. Nobody ever rode it down, mind. Only up. I never asked." },
    { do: 'camera' },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'say', who: 'ves', text: '{smile}Warm. Finally, a room with manners.' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{awed}It's going UP. Petals don't go up! ...These ones do!" },
  ],
};
