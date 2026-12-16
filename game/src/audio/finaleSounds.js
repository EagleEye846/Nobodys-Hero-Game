// (draft, 23 November 2026) The sounds of the bosses' ultimates (each phase's
// `finale`): a STINGER for each one's opening beat, struck in the breath of
// silence before its song slams back in, and the sounds of its big moments
// (the box tearing out, an act turning, the last blow and the stagger).
// They're merged into the sound effects (SFX in music.js), so they're played
// like any other: sfx('stingWarden').
//
// Each stinger is the boss in one gesture, made the game's way (synth tones
// and filtered noise, like the rest of the battle sounds): a hit you can
// tell apart with your eyes shut, and a tail that rings on under the song.
// They're kept under the song's own loudest moments (tools/stingerCheck.html
// measures them against the section each one leads into), so the song is
// still the biggest thing in the room once it's back.
//
// Tones are as in SFX: { midi, wave, length, volume, delay, slide, attack, hold }
// or { noise: 'lowpass' | 'highpass' | 'bandpass', frequency, q, sweep, ... }.

// --- Building blocks -------------------------------------------------------

// A struck metal plate: partials that don't line up (a gong's), long and
// slow to die, with a wash of noise swelling up after the strike.
const gong = (root, { volume = 0.1, length = 3, delay = 0 } = {}) => [
  ...[[0, 1], [6.8, 0.55], [12, 0.4], [17.8, 0.3], [22.2, 0.22], [25.6, 0.14]].map(([up, share], i) => ({
    midi: root + up, wave: 'sine', length: length * (1 - i * 0.1), volume: volume * share, delay: delay + i * 0.004, slide: -0.25,
  })),
  { noise: 'bandpass', frequency: 2400, q: 0.9, length: length * 0.6, volume: volume * 0.45, attack: 0.18, delay, sweep: 0.5 },
  { noise: 'lowpass', frequency: 220, q: 0.8, length: 0.35, volume: volume * 0.9, delay },
];

// A bell: a strong hum note, the strike note an octave up, and the bright
// clang (a minor third and the twelfth over it) that dies first.
const bell = (strike, { volume = 0.08, length = 2, delay = 0 } = {}) => [
  { midi: strike - 12, wave: 'sine', length, volume: volume * 0.7, delay },
  { midi: strike, wave: 'sine', length: length * 0.8, volume, delay },
  { midi: strike + 3, wave: 'sine', length: length * 0.5, volume: volume * 0.45, delay: delay + 0.003 },
  { midi: strike + 7, wave: 'triangle', length: length * 0.35, volume: volume * 0.35, delay: delay + 0.004 },
  { midi: strike + 19, wave: 'sine', length: 0.25, volume: volume * 0.3, delay: delay + 0.005 },
  { noise: 'highpass', frequency: 5200, q: 0.8, length: 0.04, volume: volume * 0.8, delay },
];

// A choir hit: the chord on soft triangles and a little reed (sawtooth),
// each note doubled a hair sharp and flat so it beats like many voices.
const choir = (notes, { volume = 0.03, length = 1.4, attack = 0.05, delay = 0, hold = 0.25 } = {}) => notes.flatMap((midi, i) => [
  { midi: midi - 0.09, wave: 'triangle', length, volume, attack, hold, delay: delay + i * 0.006 },
  { midi: midi + 0.08, wave: 'triangle', length: length * 0.95, volume, attack, hold, delay: delay + i * 0.006 + 0.01 },
  { midi, wave: 'sawtooth', length: length * 0.8, volume: volume * 0.22, attack: attack * 1.5, hold, delay: delay + i * 0.006 },
]);

// A deep thump with the air pushed after it: the floor of most of the hits.
const thump = (midi = 31, { volume = 0.2, length = 0.9, delay = 0 } = {}) => [
  { midi, wave: 'sine', length, volume, slide: -7, delay },
  { noise: 'lowpass', frequency: 320, q: 0.8, length: length * 0.45, volume: volume * 0.8, delay },
];

// A riser: noise swelling up and brightening into the slam `at` seconds on.
const riser = (at, { from = 500, to = 3.5, volume = 0.07, q = 1.2 } = {}) => [
  { noise: 'bandpass', frequency: from, q, length: at, volume, attack: at * 0.92, sweep: to },
];

// --- The stingers ----------------------------------------------------------

const SOUNDS = {
  // (draft, 11 Dec 2026) THE BELL AT EVENING (the Screen Hall's sh_3, the end of act one): the cedar log into the
  // bronze, once. A dull wooden knock, then one long low note with a slow beat in it, going down the valley and
  // taking its time; the bright clang gone in a second, the hum left ringing on.
  templeBellLong: [
    { noise: 'lowpass', frequency: 180, q: 0.9, length: 0.3, volume: 0.09 },
    ...bell(57, { volume: 0.07, length: 9 }),
    { midi: 45, wave: 'sine', length: 10, volume: 0.06, delay: 0.02, slide: -0.1 },
    { midi: 45.15, wave: 'sine', length: 10, volume: 0.04, delay: 0.02, slide: -0.1 },
    ...gong(33, { volume: 0.03, length: 6, delay: 0.05 }),
  ],
  // THE WARDEN, FINAL JUDGEMENT: a temple gong on low D and the choir
  // answering in D minor, the stone cracking under it. ("Found Wanting" is
  // in D minor; its RUIN section comes in on top, a fourth up.)
  stingWarden: [
    ...gong(26, { volume: 0.12, length: 3.2 }),
    ...choir([50, 57, 62, 65, 69], { volume: 0.026, length: 1.6, attack: 0.04 }),
    { noise: 'bandpass', frequency: 900, q: 1.4, length: 0.12, volume: 0.09, delay: 0.01 },
    { midi: 40, wave: 'square', length: 0.06, volume: 0.03, slide: -10, delay: 0.02 },
  ],
  // CAPTAIN TARRY, LAST ORDERS: a cannon fired close, and the ship's bell
  // struck twice over the smoke (two bells: all hands).
  stingTarry: [
    ...thump(26, { volume: 0.22, length: 1.1 }),
    { noise: 'lowpass', frequency: 900, q: 0.7, length: 0.3, volume: 0.2 },
    { noise: 'highpass', frequency: 2600, q: 0.7, length: 0.06, volume: 0.07 },
    ...bell(79, { volume: 0.055, length: 1.8, delay: 0.1 }),
    ...bell(79, { volume: 0.05, length: 2.2, delay: 0.3 }),
  ],
  // KING PEPTUP, UPSIDE DOWN: a puppet string snapping tight, the jaw
  // clacking twice, and the boards of the stage taking his weight. ("Upside
  // Down" opens on its own BRAAAM and gong straight after.)
  stingPeptup: [
    { midi: 96, wave: 'triangle', length: 0.18, volume: 0.05, slide: -26 },
    { noise: 'highpass', frequency: 4200, q: 1, length: 0.03, volume: 0.08 },
    { midi: 62, wave: 'square', length: 0.05, volume: 0.045, slide: -6, delay: 0.09 },
    { noise: 'bandpass', frequency: 1800, q: 2.5, length: 0.04, volume: 0.07, delay: 0.09 },
    { midi: 65, wave: 'square', length: 0.05, volume: 0.045, slide: -6, delay: 0.19 },
    { noise: 'bandpass', frequency: 2000, q: 2.5, length: 0.04, volume: 0.07, delay: 0.19 },
    ...thump(33, { volume: 0.13, length: 0.5, delay: 0.02 }),
  ],
  // CORRIE, THE LAST SPELL: a crack of lightning right overhead, a drowned
  // bell tolling low, and the sea standing up into the slam.
  stingCorrie: [
    { noise: 'highpass', frequency: 1800, q: 0.7, length: 0.12, volume: 0.2 },
    { noise: 'lowpass', frequency: 1200, q: 0.7, length: 0.3, volume: 0.16, delay: 0.02 },
    ...bell(62, { volume: 0.06, length: 2.6, delay: 0.04 }),
    ...riser(0.5, { from: 300, to: 6, volume: 0.09, q: 0.8 }),
  ],
  // THE USURPER: the stolen blade drawn (a long ring of steel), a dark low
  // chord under it, and the lanterns flaring up into the slam.
  stingUsurper: [
    { noise: 'highpass', frequency: 3600, q: 1.2, length: 0.38, volume: 0.06, sweep: 1.6 },
    { midi: 93, wave: 'triangle', length: 0.9, volume: 0.03, slide: 1, delay: 0.05 },
    { midi: 100, wave: 'sine', length: 0.7, volume: 0.02, delay: 0.06 },
    { midi: 31, wave: 'sawtooth', length: 1.2, volume: 0.045, attack: 0.02, slide: -0.3 },
    { midi: 38, wave: 'sawtooth', length: 1.1, volume: 0.03, attack: 0.02 },
    { midi: 43, wave: 'triangle', length: 1.1, volume: 0.05, attack: 0.02 },
    ...thump(31, { volume: 0.12, length: 0.7 }),
    { midi: 45, wave: 'sawtooth', length: 0.42, volume: 0.035, attack: 0.36, slide: 12, delay: 0.05 },
  ],
  // THE HUSH: its roar, low and ragged, swelling to the slam (its song
  // comes in with the glass breaking).
  stingHush: [
    { midi: 34, wave: 'sawtooth', length: 0.62, volume: 0.07, attack: 0.08, slide: 5 },
    { midi: 34.3, wave: 'sawtooth', length: 0.6, volume: 0.05, attack: 0.1, slide: 4 },
    { midi: 46, wave: 'square', length: 0.5, volume: 0.025, attack: 0.12, slide: 3 },
    { noise: 'bandpass', frequency: 420, q: 1.4, length: 0.6, volume: 0.16, attack: 0.1, sweep: 1.8 },
    { noise: 'lowpass', frequency: 260, q: 0.8, length: 0.6, volume: 0.14, attack: 0.15 },
    ...thump(29, { volume: 0.16, length: 0.8 }),
  ],
  // QUIRE, THE FINAL TALLY: four quick strokes of the pen and the fifth
  // dragged hard across them, the ledger stamped, and the counting bell.
  stingQuire: [
    ...[0, 0.06, 0.12, 0.18].map((delay) => ({ noise: 'bandpass', frequency: 3200, q: 2, length: 0.04, volume: 0.07, delay })),
    { noise: 'bandpass', frequency: 2400, q: 1.6, length: 0.12, volume: 0.09, sweep: 1.8, delay: 0.24 },
    ...thump(36, { volume: 0.16, length: 0.4, delay: 0.38 }),
    { midi: 50, wave: 'square', length: 0.06, volume: 0.05, slide: -8, delay: 0.38 },
    ...bell(83, { volume: 0.045, length: 1.4, delay: 0.38 }),
  ],
  // THE PALE OLM, ITS LAST SHIFT: two taps on the glass, the glass going
  // (a crack, then a high ring), and the pudding settling with a gloop.
  stingOlm: [
    { midi: 96, wave: 'sine', length: 0.25, volume: 0.04 },
    { midi: 91, wave: 'sine', length: 0.3, volume: 0.04, delay: 0.12 },
    { noise: 'highpass', frequency: 3400, q: 0.8, length: 0.12, volume: 0.12, delay: 0.24 },
    ...[84, 91, 95, 98].map((midi, i) => ({ midi, wave: 'sine', length: 1.5 - i * 0.2, volume: 0.022, attack: 0.03, delay: 0.25 + i * 0.01 })),
    { midi: 45, wave: 'sine', length: 0.35, volume: 0.13, slide: -9, delay: 0.24 },
    { midi: 57, wave: 'triangle', length: 0.2, volume: 0.05, slide: 9, delay: 0.42 },
  ],
  // THE DOWAGER CRAB, THE LAST BATH: her little bell rung for the maid, a
  // claw snapped shut, and the bath sloshing up over the side.
  stingDowager: [
    ...[0, 0.05, 0.1, 0.15, 0.2, 0.25].map((delay, i) => ({ midi: i % 2 ? 91 : 88, wave: 'triangle', length: 0.22, volume: 0.035, delay })),
    { midi: 100, wave: 'sine', length: 0.6, volume: 0.015, delay: 0.25 },
    { midi: 70, wave: 'square', length: 0.04, volume: 0.06, slide: -14, delay: 0.32 },
    { noise: 'bandpass', frequency: 2600, q: 3, length: 0.035, volume: 0.1, delay: 0.32 },
    { noise: 'lowpass', frequency: 1400, q: 0.7, length: 0.7, volume: 0.13, attack: 0.08, sweep: 0.4, delay: 0.34 },
    ...thump(33, { volume: 0.1, length: 0.5, delay: 0.34 }),
  ],
  // OLD GULPER, THE LAST GULP: one enormous swallow, the jaw clapping shut,
  // and a train of bubbles going up past you.
  stingGulper: [
    { midi: 43, wave: 'sine', length: 0.42, volume: 0.17, slide: -14 },
    { midi: 55, wave: 'triangle', length: 0.3, volume: 0.05, slide: -18 },
    { noise: 'lowpass', frequency: 600, q: 1.2, length: 0.3, volume: 0.12, sweep: 0.4 },
    { midi: 40, wave: 'square', length: 0.05, volume: 0.06, slide: -8, delay: 0.3 },
    { noise: 'bandpass', frequency: 1200, q: 2, length: 0.05, volume: 0.09, delay: 0.3 },
    ...[0.34, 0.42, 0.48, 0.56, 0.61, 0.7].map((delay, i) => ({ midi: 74 + i * 2, wave: 'sine', length: 0.06, volume: 0.03, slide: 7, delay })),
  ],
  // MADAM FAIRWEATHER, THE LAST DANCE: her music box wound hard (the
  // ratchet), and one stroke of the ballroom clock. (Her arm creaking off at
  // the peg and the slam are their own sounds.)
  stingFairweather: [
    ...[0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].map((delay, i) => ({ midi: 82 + (i % 2), wave: 'square', length: 0.025, volume: 0.035, delay })),
    ...[0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].map((delay) => ({ noise: 'highpass', frequency: 3800, q: 1.5, length: 0.02, volume: 0.04, delay })),
    ...bell(69, { volume: 0.06, length: 2.4, delay: 0.05 }),
    ...[93, 88, 84].map((midi, i) => ({ midi, wave: 'sine', length: 0.4, volume: 0.022, delay: 0.12 + i * 0.09 })),
  ],
  // THE HEATH HART, ITS LAST STAND: the stag's bellow, the antlers clashed
  // down, and the heath catching with a whump.
  stingHart: [
    { midi: 45, wave: 'sawtooth', length: 0.55, volume: 0.045, attack: 0.08, slide: 7 },
    { midi: 57, wave: 'triangle', length: 0.5, volume: 0.05, attack: 0.08, slide: 6 },
    { noise: 'bandpass', frequency: 700, q: 2, length: 0.5, volume: 0.09, attack: 0.08, sweep: 1.5 },
    { midi: 76, wave: 'square', length: 0.05, volume: 0.045, slide: -10, delay: 0.32 },
    { midi: 81, wave: 'triangle', length: 0.4, volume: 0.03, delay: 0.32 },
    { noise: 'highpass', frequency: 3000, q: 1, length: 0.06, volume: 0.09, delay: 0.32 },
    { noise: 'bandpass', frequency: 500, q: 0.8, length: 0.6, volume: 0.1, attack: 0.03, sweep: 2.2, delay: 0.36 },
    ...thump(31, { volume: 0.12, length: 0.6, delay: 0.34 }),
  ],
  // THE BARROW TORTOISE, ITS LAST SPRING: the stone shell grinding round,
  // a deep earth drum, and the shell bursting into flower on top.
  stingTortoise: [
    { noise: 'lowpass', frequency: 240, q: 2, length: 0.42, volume: 0.16, attack: 0.1 },
    { midi: 31, wave: 'sawtooth', length: 0.42, volume: 0.03, attack: 0.1, slide: 2 },
    ...thump(28, { volume: 0.18, length: 1.0, delay: 0.3 }),
    ...[72, 76, 79, 84].map((midi, i) => ({ midi, wave: 'triangle', length: 0.5, volume: 0.03, delay: 0.32 + i * 0.05 })),
  ],

  // (draft, 23 November 2026) THE CINDERWYRM, I AM WHAT BURNED: a long breath
  // drawn in (the air rushing into it), its old heart once, and the green fire
  // going up in its throat with a roar and a choir of low voices under it.
  stingWyrm: [
    { noise: 'bandpass', frequency: 300, q: 1.1, length: 0.36, volume: 0.09, attack: 0.3, sweep: 3.5 },
    ...thump(26, { volume: 0.16, length: 0.7, delay: 0.05 }),
    { midi: 30, wave: 'sawtooth', length: 0.9, volume: 0.04, attack: 0.05, slide: 3, delay: 0.34 },
    { noise: 'lowpass', frequency: 900, q: 1.4, length: 0.9, volume: 0.12, attack: 0.04, sweep: 2.4, delay: 0.34 },
    ...choir([42, 49, 54], { volume: 0.022, length: 1.2, attack: 0.08, delay: 0.36 }),
  ],

  // (draft, 24 November 2026) OLD NO. 2, ALL HANDS: the fire bell struck twice,
  // hard, on its G, then the pump heaving with a whump of steam under it.
  stingEngine: [
    ...bell(79, { volume: 0.07, length: 1.6 }),
    ...bell(79, { volume: 0.08, length: 1.8, delay: 0.2 }),
    { noise: 'highpass', frequency: 1800, q: 0.8, length: 0.4, volume: 0.07, attack: 0.04, sweep: 0.6, delay: 0.32 },
    ...thump(31, { volume: 0.13, length: 0.7, delay: 0.34 }),
  ],

  // (draft, 27 November 2026) THE LONG MARE, THE WHOLE HILL: her scream (a
  // whinny, up and shaking down), and both forefeet coming down on the chalk.
  stingMare: [
    { midi: 74, wave: 'sawtooth', length: 0.16, volume: 0.035, attack: 0.02, slide: 9 },
    ...[0, 1, 2, 3, 4].map((i) => ({ midi: 86 - i * 2.5, wave: 'sawtooth', length: 0.07, volume: 0.04 - i * 0.004, slide: -3, delay: 0.14 + i * 0.045 })),
    ...[0, 1, 2, 3, 4].map((i) => ({ midi: 81 - i * 2.5, wave: 'triangle', length: 0.07, volume: 0.035, slide: -3, delay: 0.14 + i * 0.045 })),
    { noise: 'bandpass', frequency: 1900, q: 2.2, length: 0.36, volume: 0.07, attack: 0.03, sweep: 0.6 },
    { noise: 'highpass', frequency: 2600, q: 1, length: 0.04, volume: 0.09, delay: 0.36 },
    ...thump(33, { volume: 0.15, length: 0.6, delay: 0.36 }),
    ...thump(29, { volume: 0.13, length: 0.7, delay: 0.42 }),
  ],
  // SHELLBACK, NO VISITORS: both claws clacked shut, hard, and the pool
  // coming up under it with a deep glug.
  stingShell: [
    ...[0, 0.11].flatMap((delay) => [
      { midi: 67, wave: 'square', length: 0.035, volume: 0.05, slide: -8, delay },
      { noise: 'highpass', frequency: 2200, q: 1.4, length: 0.03, volume: 0.1, delay },
    ]),
    { noise: 'lowpass', frequency: 300, q: 3, length: 0.3, volume: 0.13, attack: 0.08, sweep: 2.4, delay: 0.14 },
    { midi: 36, wave: 'sine', length: 0.22, volume: 0.12, slide: 9, delay: 0.2 },
    ...thump(28, { volume: 0.16, length: 0.8, delay: 0.36 }),
  ],
  // HIGHFLYER, HIGHER THAN EVER: its string drawn tight and plucked (it
  // sings, rising), the cloth snapping full of wind.
  // (draft, 6 Dec 2026) THE GATE TWINS, THE GATE SHUTS: two stone jaws meeting (a heavy double clack, low and
  // high) and the temple's gong under it, ringing on.
  stingTwins: [
    { noise: 'highpass', frequency: 1800, q: 1.2, length: 0.04, volume: 0.11 },
    ...thump(29, { volume: 0.16, length: 0.7 }),
    { noise: 'highpass', frequency: 2600, q: 1.2, length: 0.04, volume: 0.09, delay: 0.16 },
    ...thump(36, { volume: 0.12, length: 0.5, delay: 0.16 }),
    ...gong(38, { volume: 0.07, length: 2.4, delay: 0.2 }),
  ],
  stingKite: [
    { midi: 69, wave: 'triangle', length: 0.44, volume: 0.06, slide: 14, attack: 0.01 },
    { midi: 81, wave: 'sine', length: 0.44, volume: 0.035, slide: 14, attack: 0.02 },
    { noise: 'bandpass', frequency: 900, q: 1.3, length: 0.42, volume: 0.07, attack: 0.36, sweep: 3.2 },
    { noise: 'highpass', frequency: 2400, q: 0.9, length: 0.05, volume: 0.1, delay: 0.4 },
    { noise: 'lowpass', frequency: 500, q: 0.8, length: 0.25, volume: 0.1, delay: 0.4 },
  ],

  // --- Their big moments ---------------------------------------------------

  // The box tearing out across the stage: canvas ripping, and the air going.
  ultTear: [
    { noise: 'bandpass', frequency: 1600, q: 1.2, length: 0.3, volume: 0.09, sweep: 2.2 },
    ...[0, 0.05, 0.11, 0.16, 0.22].map((delay) => ({ noise: 'highpass', frequency: 3000, q: 1, length: 0.03, volume: 0.05, delay })),
    { midi: 38, wave: 'sine', length: 0.4, volume: 0.1, slide: -6 },
  ],
  // An act turning: a short low swell that lands on the new act.
  ultAct: [
    { noise: 'bandpass', frequency: 600, q: 1, length: 0.35, volume: 0.05, attack: 0.3, sweep: 3 },
    { midi: 38, wave: 'sine', length: 0.45, volume: 0.1, slide: -5, delay: 0.33 },
  ],
  // The Warden's last stroke landing: the choir again, broken off high, and
  // the stone giving at last.
  lastWarden: [
    ...choir([62, 69, 74], { volume: 0.022, length: 1.1, attack: 0.02, hold: 0.1 }),
    ...thump(26, { volume: 0.16, length: 1.4 }),
  ],
  // Tarry's last order: the bell, once more, cracked and slow.
  lastTarry: [...bell(79, { volume: 0.05, length: 2.8 }), ...thump(28, { volume: 0.1, length: 0.8 })],
  // Peptup's head going back onto him: the strings let go, all at once.
  lastPeptup: [
    ...[0, 0.04, 0.09, 0.15].map((delay, i) => ({ midi: 94 - i * 5, wave: 'triangle', length: 0.3, volume: 0.03, slide: -20, delay })),
    ...thump(31, { volume: 0.14, length: 0.7, delay: 0.1 }),
  ],
  // Corrie's last wave breaking: the bell tolled under it, deep.
  lastCorrie: [...bell(50, { volume: 0.06, length: 3.2 }), ...thump(26, { volume: 0.12, length: 1.2 })],
  // The Usurper's crown splitting: one high ring of the blade, cut off short.
  lastUsurper: [
    { midi: 98, wave: 'triangle', length: 0.5, volume: 0.03, slide: -1 },
    { midi: 105, wave: 'sine', length: 0.3, volume: 0.018 },
    ...thump(29, { volume: 0.14, length: 1 }),
  ],
  // The Hush on the rocks: the roar breaking off into a groan.
  lastHush: [
    { midi: 40, wave: 'sawtooth', length: 0.9, volume: 0.045, slide: -9 },
    { noise: 'bandpass', frequency: 360, q: 1.3, length: 0.9, volume: 0.1, sweep: 0.5 },
  ],
  // Quire's last count: the book slammed shut.
  lastQuire: [
    { noise: 'lowpass', frequency: 1200, q: 0.8, length: 0.12, volume: 0.18 },
    ...thump(33, { volume: 0.14, length: 0.6 }),
    { noise: 'bandpass', frequency: 900, q: 1, length: 0.5, volume: 0.04, delay: 0.06, sweep: 0.5 },
  ],
  // The Pale Olm poured out: the last of the glass ringing down.
  lastOlm: [...[96, 93, 89, 86, 84].map((midi, i) => ({ midi, wave: 'sine', length: 0.9, volume: 0.025, delay: i * 0.11 })), { midi: 40, wave: 'sine', length: 0.6, volume: 0.1, slide: -8 }],
  // The Dowager's bath drained: the plug pulled, the water gurgling away.
  lastDowager: [
    ...[0, 0.12, 0.2, 0.33, 0.41, 0.55].map((delay, i) => ({ midi: 50 - i, wave: 'sine', length: 0.12, volume: 0.07, slide: -10, delay })),
    { noise: 'lowpass', frequency: 700, q: 1.4, length: 0.8, volume: 0.08, sweep: 0.4 },
  ],
  // Old Gulper's last breath let out: a long low bubble-up.
  lastGulper: [
    { noise: 'lowpass', frequency: 500, q: 1, length: 1.2, volume: 0.08, sweep: 0.5 },
    ...[0.1, 0.3, 0.45, 0.7, 0.85, 1.1].map((delay, i) => ({ midi: 70 + i * 2, wave: 'sine', length: 0.07, volume: 0.025, slide: 6, delay })),
  ],
  // Fairweather's arm slammed down on the last beat: the clock's last stroke.
  lastFairweather: [...bell(57, { volume: 0.06, length: 3 }), ...thump(28, { volume: 0.1, length: 0.8 })],
  // The Heath Hart's last stand broken: antlers cracking, the fire guttering out.
  lastHart: [
    { midi: 74, wave: 'square', length: 0.05, volume: 0.04, slide: -12 },
    { noise: 'highpass', frequency: 2800, q: 1, length: 0.08, volume: 0.08 },
    { noise: 'bandpass', frequency: 1100, q: 0.7, length: 0.9, volume: 0.06, sweep: 0.3, delay: 0.05 },
    ...thump(31, { volume: 0.12, length: 0.8 }),
  ],
  // The Cinderwyrm's last blow: the hero's light going off inside its chest. Nova's own cast sound
  // (a high sine falling, a low sine, a burst of noise: `nova` in music.js) blown up: the high voice
  // doubled and falling two octaves over two seconds, the boom far bigger and longer with another under
  // it, the burst long. (The orchestra's hit under it is the song's: cinderwyrmTheme.js, 'nova'.)
  novaDive: [
    { midi: 84, wave: 'sine', length: 2.2, volume: 0.07, slide: -24, attack: 0.05 },
    { midi: 96, wave: 'sine', length: 1.8, volume: 0.04, slide: -24, attack: 0.05 },
    { midi: 91, wave: 'sine', length: 2.0, volume: 0.03, slide: -19, attack: 0.1, delay: 0.08 },
    { midi: 28, wave: 'sine', length: 3.6, volume: 0.26, slide: -5, delay: 0.1 },
    { midi: 16, wave: 'sine', length: 3.0, volume: 0.2, slide: -3, delay: 0.1 },
    { noise: 'lowpass', frequency: 900, q: 0.7, length: 2.6, volume: 0.14, sweep: 0.4, delay: 0.05 },
    { noise: 'highpass', frequency: 3000, q: 0.8, length: 1.6, volume: 0.05, sweep: 0.5, delay: 0.05 },
  ],
  // (draft) The Cinderwyrm's last breath broken: the fire going out of it in a long hiss, and the stone taking its weight.
  lastWyrm: [
    { noise: 'highpass', frequency: 2600, q: 0.9, length: 1.4, volume: 0.07, sweep: 0.25 },
    { noise: 'bandpass', frequency: 700, q: 0.7, length: 1.2, volume: 0.05, sweep: 0.3, delay: 0.05 },
    ...thump(24, { volume: 0.15, length: 1.1, delay: 0.25 }),
    ...gong(30, { volume: 0.05, length: 2.6, delay: 0.25 }),
  ],
  // (draft) Old No. 2 spent: the last of the steam going out of it in a long
  // sigh, the pump settling, and the bell, once, softly.
  lastEngine: [
    { noise: 'highpass', frequency: 2400, q: 0.9, length: 1.3, volume: 0.06, sweep: 0.3 },
    ...thump(29, { volume: 0.12, length: 0.9, delay: 0.1 }),
    ...bell(79, { volume: 0.035, length: 2.6, delay: 0.55 }),
  ],
  // The Barrow Tortoise's shell settling: stone on stone, and petals falling.
  lastTortoise: [
    { noise: 'lowpass', frequency: 260, q: 1.6, length: 0.6, volume: 0.13 },
    ...thump(28, { volume: 0.14, length: 1 }),
    ...[84, 79, 76, 72].map((midi, i) => ({ midi, wave: 'triangle', length: 0.4, volume: 0.022, delay: 0.25 + i * 0.12 })),
  ],
  // (draft, 27 November 2026) The Long Mare's last strike: the chalk cracking
  // right across, and her going down into the hill.
  lastMare: [
    { noise: 'highpass', frequency: 2800, q: 1, length: 0.05, volume: 0.1 },
    ...[0.04, 0.09, 0.15].map((delay, i) => ({ noise: 'bandpass', frequency: 1800 - i * 400, q: 2, length: 0.05, volume: 0.06, delay })),
    ...thump(28, { volume: 0.18, length: 1.3 }),
    ...[77, 74, 69, 62].map((midi, i) => ({ midi, wave: 'triangle', length: 0.5, volume: 0.022, delay: 0.3 + i * 0.14 })),
  ],
  // Shellback's last snap: the pincer shut on nothing, and it pulling in
  // with a hollow knock.
  lastShell: [
    { midi: 64, wave: 'square', length: 0.04, volume: 0.06, slide: -9 },
    { noise: 'highpass', frequency: 2400, q: 1.2, length: 0.04, volume: 0.11 },
    ...thump(30, { volume: 0.17, length: 1.1, delay: 0.03 }),
    { midi: 48, wave: 'sine', length: 0.3, volume: 0.07, slide: -4, delay: 0.42 },
    { noise: 'lowpass', frequency: 260, q: 2.5, length: 0.2, volume: 0.09, delay: 0.42 },
  ],
  // (draft, 6 Dec 2026) The Twins' great shape coming apart: stone cracking, and a puff of dust.
  lastTwins: [
    { noise: 'highpass', frequency: 2000, q: 1, length: 0.05, volume: 0.12 },
    { noise: 'bandpass', frequency: 700, q: 0.7, length: 0.5, volume: 0.08, attack: 0.02, sweep: 0.5, delay: 0.04 },
    ...thump(27, { volume: 0.17, length: 1.0, delay: 0.05 }),
  ],
  // Highflyer's string parting: a snap, and the note it held falling away.
  lastKite: [
    { noise: 'highpass', frequency: 3200, q: 1, length: 0.03, volume: 0.12 },
    { midi: 88, wave: 'triangle', length: 0.05, volume: 0.06, slide: -12 },
    { midi: 81, wave: 'sine', length: 1.6, volume: 0.045, slide: -9, delay: 0.03 },
    { midi: 69, wave: 'triangle', length: 1.4, volume: 0.025, slide: -7, delay: 0.05 },
    { noise: 'bandpass', frequency: 1200, q: 0.8, length: 1.2, volume: 0.035, attack: 0.1, sweep: 0.4, delay: 0.05 },
  ],
};

// How far each is turned up from how it's written, so it sits where it should
// (tools/stingerCheck.html): a stinger, alone in the silence, at about the
// loudness of the slam's own hits and some 8 to 10 dB under the loudest of the
// song coming in; the big moments, over the song, a little under that, and the
// tear and the act turns softer again, so they colour the music, not cover it.
const GAIN = {
  stingWarden: 1.6, stingTarry: 2.3, stingPeptup: 3.2, stingCorrie: 2.5, stingUsurper: 3.0, stingHush: 3.2,
  stingQuire: 2.6, stingOlm: 3.0, stingDowager: 4.1, stingGulper: 2.8, stingFairweather: 3.0, stingHart: 4.2,
  stingTortoise: 3.2, stingWyrm: 3.0, novaDive: 2.6,
  ultTear: 2.26, ultAct: 2.0,
  lastWarden: 2.26, lastTarry: 2.07, lastPeptup: 2.34, lastCorrie: 1.53, lastUsurper: 2.57, lastHush: 6.0,
  lastQuire: 2.26, lastOlm: 2.04, lastDowager: 4.07, lastGulper: 10, lastFairweather: 1.68, lastHart: 2.54,
  lastTortoise: 2.88, lastWyrm: 2.4,
  stingEngine: 2.6, lastEngine: 2.3,
  stingMare: 2.6, lastMare: 2.4, stingShell: 3.7, lastShell: 2.4, stingKite: 10, lastKite: 3.8,
};
export const FINALE_SFX = Object.fromEntries(Object.entries(SOUNDS).map(([name, tones]) => [name, tones.map((tone) => ({ ...tone, volume: tone.volume * (GAIN[name] ?? 1) }))]));
