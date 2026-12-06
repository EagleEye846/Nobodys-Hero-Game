// THE KITE'S TRAIL (draft, 28 November 2026): the way to chapter 6's star guardian (Highflyer, the kite over the glass
// spire) is hidden until it's earned. Three things, in any order:
//   1. MIDGE'S KITE (midges_kite): Z on Midge at the top of the tray run (hearth_tray_run). She tells you about her
//      gran-gran's kite that got away and gives you Gran-gran's Reel (kite_reel), strung new.
//   2. THE CLUES: four optional looks across the chapter, each remembered as seen (a prop's `sees`, or a scene):
//        kite_clue_notice  Midge's lost-kite notice in the old square (hearth_old_square 26,12)
//        kite_clue_knot    the sock bow at the scholar's camp, tied with the kite's own knot (camps_scholar 14,4)
//        kite_clue_tail    a torn length of the kite's tail on a thorn in the Wind Gap (dn_wind_gap 31,4)
//        kite_clue_glint   the glint over the glass needle, through the fire-watchers' post (el_bellows 11,2)
//   3. With the reel and any three clues, in Pim's hollow: KITE DRAUGHT (kite_draught). Bramble feels the warm air
//      coming out of the split behind the hut; from then on the split gleams, has a "!", and he can dig it.
// Before that the split is only a dark crack with ash packed in it (no gleam, no "!", nothing to dig), so the
// detour can't be stumbled on. Saves that had already found the way get every flag (upgradeSave, saveGame.js),
// and the room shows it open for anyone who has been in the glass hollow or met the kite.
// Walks: Midge's scene keeps to the top shelf of the tray run (x 18-20, rows 3-5); the draught keeps to the
// middle of Pim's hollow (x 10-16, rows 5-12: no monsters there). The glint has no walks (the Bellows' adder is
// down at rows 6, x 6-9). Every line is a draft.

export const KITE_CLUES = ['kite_clue_notice', 'kite_clue_knot', 'kite_clue_tail', 'kite_clue_glint'];

// The scenes that mean the way in has already been found (an older save, or the detour done).
export const KITE_WAY_FOUND = ['kite_draught', 'into_the_glass', 'highflyer_meets', 'highflyer_spared', 'highflyer_beaten', 'kite_comes_home'];

const PAIR = (vx, vy, bx, by) => [
  { id: 'ves', look: 'prop:vesper_stand', x: vx, y: vy, portrait: 'vesper', plays: 'vesper' },
  { id: 'bramble', look: 'prop:bramble_stand', x: bx, y: by, portrait: 'bramble', plays: 'bramble' },
];

// MIDGE'S KITE: Z on Midge, the first time. She hands over the reel (the room's prop then shows her lap empty).
export const MIDGES_KITE = {
  id: 'midges_kite',
  room: 'hearth_tray_run',
  once: true,
  sees: ['midges_kite'],

  actors: [
    { id: 'midge', look: 'prop:hd_midge', x: 19, y: 3, plays: 'hearth_midge' },
    { id: 'reel', look: 'prop:gh_reel', x: 19, y: 3, hidden: true },
    ...PAIR(18, 5, 20, 5),
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 19, y: 4 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 18, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 20, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "Midge doesn't slide. She sits on her tray at the top of the run with an empty kite reel in her lap, and looks up at the smoke." },
    { do: 'say', who: 'midge', text: "Shh. I'm looking." },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: '{thinking}At what?' },
    // (draft, 2 Dec 2026, Patrick: Midge is little, so it's her own kite, lost last summer, not a hundred years ago.)
    { do: 'say', who: 'midge', text: "My kite. Gran-gran made it me. I took it too near the glass tower, and the hot wind grabbed it, and the string went right out of my paws." },
    { do: 'say', who: 'midge', text: "I shouted at it to stay up till I came and got it. It's still up there. You only see it when the smoke goes thin." },
    { do: 'say', who: 'midge', text: "Gran-gran says I'm too little to go out there." },
    { do: 'face', who: 'ves', at: 'midge' },
    { do: 'say', who: 'ves', text: "{bored}Kites come down. That's the whole thing about kites." },
    { do: 'act', who: 'midge', act: 'hop' },
    { do: 'say', who: 'midge', text: "Not this one. It's got a face." },
    { do: 'say', who: 'ves', text: "{smile}Oh. Well. If it's got a FACE." },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', who: 'midge', text: "...You're going out there, aren't you. Where nobody goes." },
    // The reel out of her lap and into your hands.
    { do: 'animate', who: 'midge', animation: 'hd_midge_empty', speed: 0.6 },
    { do: 'appear', who: 'reel', at: { x: 19, y: 3 }, seconds: 0.2 },
    { do: 'walk', who: 'reel', to: { x: 19, y: 3.6 }, pace: 18 },
    { do: 'say', who: 'midge', text: "Take Gran-gran's reel. I put new string on it. Lots." },
    { do: 'leave', who: 'reel', seconds: 0.3 },
    { do: 'give', item: 'kite_reel', lacks: 'kite_reel' },
    { do: 'say', who: 'midge', text: "Three bows came off its tail in the wind. A ribbon, and a sock, and a bit of my pinny. It'll want them back." },
    { do: 'say', who: 'midge', text: "If you find it, bring it home. Gently. It doesn't like being told." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{determined}We'll find it! ...{thinking}Where do we look?" },
    { do: 'say', who: 'midge', text: 'Up.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}Can't argue with that." },
  ],
};

// THE GLINT: Z on the fire-watchers' sighting post at the head of the Bellows (el_bellows 11,2), the first time.
// Through its ring: the glass needle over the rocks, and the kite glinting over it for a moment.
export const KITE_CLUE_GLINT = {
  id: 'kite_clue_glint',
  room: 'el_bellows',
  once: true,
  sees: ['kite_clue_glint'],

  actors: [
    ...PAIR(10, 4, 12, 4),
    { id: 'glint', look: 'anim:gh_kite_glint', animation: 'gh_kite_glint', speed: 0.5, x: 13, y: 0, hidden: true },
  ],

  steps: [
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'say', text: 'An iron stake with a ring welded to the top at eye height. The old fire-watchers lined these up on fires a long way off. You put your eye to the ring.' },
    { do: 'say', text: 'Far off over the black rocks, a needle of green-black glass stands up into the smoke. The smoke over it goes thin...' },
    { do: 'sound', name: 'whoosh' },
    { do: 'appear', who: 'glint', seconds: 1.2 },
    { do: 'wait', seconds: 0.8 },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{surprised}There's a bird up there with a FACE." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}Birds have faces, Bramble.' },
    { do: 'say', who: 'bramble', text: '{determined}Not painted on.' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: '{surprised}...Huh.' },
    { do: 'leave', who: 'glint', seconds: 1.5 },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', text: 'The smoke closes over it again.' },
  ],
};

// THE DRAUGHT: in Pim's hollow with the reel and three of the four clues (the room's triggers). Bramble feels the
// warm air coming out of the split behind the hut, and goes to it; the split gleams. After this it can be dug.
export const KITE_DRAUGHT = {
  id: 'kite_draught',
  room: 'el_pims_hollow',
  once: true,
  sees: ['kite_draught'],

  actors: [
    ...PAIR(14, 12, 16, 12),
    // The gleam far in the split, over its dark (the room's gh_cleft takes over after).
    { id: 'gleam', look: 'anim:gh_cleft', animation: 'gh_cleft', speed: 0.5, x: 11, y: 1, hidden: true },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 15, y: 11 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 14, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 12 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'wait', seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', who: 'bramble', text: "{thinking}...There's a draught coming out of that wall." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}Walls don't do that." },
    // Off he goes, round Pim's door to the back of the hut.
    { do: 'walk', who: 'bramble', to: { x: 10, y: 9 }, fast: true },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 5 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 11, y: 5 } },
    { do: 'appear', who: 'gleam', seconds: 1.2 },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}This one does! It's coming out of the crack! It smells like burnt sugar!" },
    { do: 'say', text: 'Behind the hut, warm air breathes out of a split in the rock, through the ash packed into it. Far in, something gleams green.' },
    { do: 'say', who: 'ves', text: '{smile}All right. That one does.' },
    { do: 'camera' },
  ],
};
