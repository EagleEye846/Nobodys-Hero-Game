import { melody, chordLine, sustained, arpeggio, transpose, hits, repeat, midi } from '../../audio/notation.js';

// "Race You to the Dragon" (draft title; it's Ferris's line): the song for
// the Chapter 6 trailer (tools/trailer6.html), 5 December 2026.
//
// Fast, minor and loud: an orchestra and a real drum kit (recordings from
// assets/audio/samples/, not synths), with hard silences before every big
// hit. 160 BPM, a step is a 16th, a bar is 1.5 seconds.
//
// THE HOOK is the Cinderwyrm's own motif ("What Burned", cinderwyrmTheme.js:
// C# B A F#, falling, and its sigh, E# up to F#), played four times as fast
// and made to run on: the fall and the sigh in one bar, a climb back up,
// the same again a third higher, and a turn on the dominant.
//     C# - B A F# - E# F# | . . A B C# - D - | E - D C# A - G# A | . . C# - B - G# -
//     C# - B A F# - E# F# | . . A B C# - F# - | G - F# D B - D B | C# - - - E# - - -
// Chords, one a bar: F# minor, D, A, C#; F# minor, D, G, C#. The G is the
// dragon's own borrowed chord (the flat second).
// The finale's last bar is the motif bare, as four blows: C# B A F#.
//
// 38 bars, 57 seconds:
//
//   open     3 bars  0:00    out of black, sound from the first frame: a
//                            low note, a breath of wind, a quick heart, the
//                            motif on far horns; the ground breathes; a
//                            cymbal swells into...
//   drive    8 bars  0:04.5  ONE HIT and the hook straight in: cellos, horns
//                            and the kit; trumpet and violins the second time
//   build    3 bars  0:16.5  the motif's fall, a step higher every half bar;
//                            the kit's toms, a roll; two beats of dead silence
//   drop     8 bars  0:21    THE DROP: the hook on all the brass and the
//                            choir, strings racing, the kit flat out
//   hush     3 bars  0:33    one deep hit; a heartbeat, a breath, the motif
//                            on one violin; two beats of dead silence
//   finale   8 bars  0:37.5  up a semitone, everything, the kit in double
//                            time; four blows; two beats of dead silence
//   slam   1.5 bars  0:49.5  ONE NOTE, low, on everything. A beat of dead
//                            silence
//   title  3.5 bars  0:51.75 a hit for the name, a second for the chapter;
//                            the motif once on a music box, coming home on
//                            the last hit
//
// tools/trailer6.html cuts its shots on these bars. The only synths are a
// kick and a sub-boom under the big hits, for punch.

const BAR = 16;
const HALF = 8;
const rest = (bars) => Array(Math.round(bars * BAR)).fill('.');
const silent = (steps) => Array(steps).fill('.');
const held = (note, steps) => [typeof note === 'number' ? note : midi(note), ...Array(steps - 1).fill('-')];
const tune = (text) => melody(text, 2); // each token an 8th note
const run = (text) => melody(text, 1);  // each token a 16th
// Any note above `top` dropped an octave: for an instrument whose real
// recordings stop there, so nothing plays stretched far off its own note.
const fold = (steps, top) => steps.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
// The last `steps` of every track in a section cut dead.
const cutEnd = (section, steps) => Object.fromEntries(Object.entries(section).map(([track, notes]) => [track, [...notes.slice(0, notes.length - steps), ...silent(steps)]]));
// Every track of a section cut to `steps` long.
const trimTo = (section, steps) => Object.fromEntries(Object.entries(section).map(([track, notes]) => [track, notes.slice(0, steps)]));
// Single notes (or 'x' drum hits) at given steps of a section `bars` long.
const put = (bars, notes) => Array.from({ length: bars * BAR }, (_, i) => (notes[i] == null ? '.' : notes[i] === 'x' ? 'x' : typeof notes[i] === 'number' ? notes[i] : midi(notes[i])));

// --- The hook, in F# minor. ---
const HOOK_A = 'C#5 - B4 A4 F#4 - E#4 F#4 | . . A4 B4 C#5 - D5 - | E5 - D5 C#5 A4 - G#4 A4 | . . C#5 - B4 - G#4 - |';
const HOOK_B = 'C#5 - B4 A4 F#4 - E#4 F#4 | . . A4 B4 C#5 - F#5 - | G5 - F#5 D5 B4 - D5 B4 | C#5 - - - E#5 - - - |';
// For the finale: the last bar is the motif alone, four blows, and nothing.
const HOOK_B_STOP = 'C#5 - B4 A4 F#4 - E#4 F#4 | . . A4 B4 C#5 - F#5 - | G5 - F#5 D5 B4 - D5 B4 | C#5 B4 A4 F#4 . . . . |';
const HOOK = tune(`${HOOK_A} ${HOOK_B}`);
const HOOK_STOP = tune(`${HOOK_A} ${HOOK_B_STOP}`);
const A_CHORDS = 'F#m D A C#';
const B_CHORDS = 'F#m D G C#';
const CHORDS = `${A_CHORDS} ${B_CHORDS}`;
const CHORDS_7 = `${A_CHORDS} F#m D G`;

// --- The open and the hush: the dragon's motif slow, stopping on its
// leaning note. ---
const SLOW_MOTIF = tune('C#4 - - - B3 - A3 - | F#3 - - - - - E#3 - | - - - - - - - - |');

// --- The build: the motif's fall, a step higher every half bar. ---
const CLIMB = tune('C#4 B3 A3 F#3 D4 C#4 B3 G#3 | E4 D4 C#4 A3 F#4 E4 D4 B3 | G#4 F#4 E#4 C#4 . . . . |');
const RUN_UP = run('C#5 D#5 E#5 F#5 G#5 A5 B5 C#6 . . . . . . . .');

// --- Patterns for chordLine and arpeggio (8 steps: half a bar). ---
const DRIVE = [0, '.', 0, 12, '.', 0, 12, 7];
const DIG = [0, '.', '.', 0, '.', '.', 0, 0];
const CHUG = [0, 0, '.', 0, 0, '.', 0, 0];
const RACE = [0, 7, 12, 'third', 12, 7, 'tenth', 7];
const RACE_UP = [12, 'tenth', 19, 24, 19, 'tenth', 12, 7];
const PEDAL_8 = [0, '.', 0, '.', 0, '.', 0, '.'];
const PEDAL_16 = Array(8).fill(0);
const HAMMER = [12, '.', '.', 12, '.', '.', 19, '.'];
// The whole brass on the 3-3-2.
const STAB = [0, '.', '.', 0, '.', '.', 0, '.'];
const STAB_5 = [7, '.', '.', 7, '.', '.', 7, '.'];
// A chord a bar is written twice for the half-bar patterns.
const twice = (chords) => chords.split(' ').flatMap((c) => [c, c]).join(' ');

// --- Timpani: every chord's root lands between F2 and E3, where the real
// drums are tuned. -5 is the fifth below. ---
const timpRoot = (chord) => 41 + ((midi(`${chord.replace(/m$/, '')}4`) % 12) - 5 + 12) % 12;
const timp = (chords, pattern) => chords.split(/\s+/).filter(Boolean).flatMap((chord) => pattern.map((p) => (typeof p === 'number' ? timpRoot(chord) + p : p)));
const T_POUND = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', 0, '.', -5, '.', '.', '.'];
const T_GALLOP = [0, '.', 0, 0, '.', 0, 0, '.', 0, '.', 0, 0, -5, '.', -5, 0];
const timpRoll = (chord, steps = BAR) => held(timpRoot(chord), steps);

// --- The orchestra's drums (a bar each). ---
const HIT = hits('x....... ........');
const TAIKO = hits('x..x..x. x..x..x.');
const TAIKO_16 = hits('x.xxx.xx x.xxx.xx');
const FOUR = hits('x.x.x.x. ........');
const every = (bars, n, hit = HIT) => Array.from({ length: bars }, (_, i) => (i % n === 0 ? hit : rest(1))).flat();
// The cymbal swell is loudest 3.18s in (sampleSets.js): at 160 BPM that's
// 34 steps, so it starts 34 steps before where it should peak.
const SWELL_STEPS = 34;
const swellInto = (bars, silentSteps = 0) => [...silent(bars * BAR - SWELL_STEPS - silentSteps), ...held(60, SWELL_STEPS), ...silent(silentSteps)];

// --- The kit: a real rock kit, one piece a note (sampleSets.js: rockKit).
// A bar of 16 characters, one piece a track. ---
const piece = (note) => (text) => [...text.replace(/[\s|]/g, '')].map((c) => (c === 'x' ? note : '.'));
const K = piece(60), S = piece(61), GHOST = piece(63), HAT = piece(68), OPEN = piece(71), CRASH = piece(72), CHINA = piece(73);
// (Toms: 1 the highest, 4 the floor tom.)
const toms = (text) => [...text.replace(/[\s|]/g, '')].map((c) => (c >= '1' && c <= '4' ? 63 + Number(c) : '.'));
const KICK_DRIVE = K('x.....x. x.x.....');
const SNARE_BACK = S('....x... ....x...');
const HAT_8 = HAT('x.x.x.x. x.x.x.x.');
const HAT_16 = HAT('xxxxxxxx xxxxxxxx');
const KICK_DROP = K('x..x..x. x..x..x.');
const KICK_DROP_2 = K('x..x..x. x.x..xx.');
const GHOSTS = GHOST('.......x .x.....x');
// The finale: double time, the kick on every 8th and the snare between.
const KICK_FAST = K('x.x.x.x. x.x.x.x.');
const SNARE_FAST = S('..x...x. ..x...x.');
const SNARE_FILL = S('x.x.xxxx ........');
const TOM_FILL = toms('........ 11223344');
const TOM_FILL_BAR = toms('1.1.22.2 33.34444');
const CRASH_1 = CRASH('x....... ........');
const CHINA_24 = CHINA('....x... ....x...');

// Shifts every pitched track in a section, leaving the drums alone.
const UNPITCHED = ['kick', 'boom', 'snareRoll', 'taikoBuild', 'impact', 'crash', 'gong', 'bassDrum', 'bigDrum', 'taiko', 'swell', 'heart', 'breath', 'anvil',
  'kitKick', 'kitSnare', 'kitGhost', 'kitHat', 'kitOpen', 'kitToms', 'kitCrash', 'kitChina'];
function shiftSection(section, semitones) {
  return Object.fromEntries(Object.entries(section).map(([track, steps]) => [track, UNPITCHED.includes(track) ? steps : transpose(steps, semitones)]));
}
// The finale and everything after are written in F# minor and played a
// semitone up, in G minor (as the dragon's own song lifts).
const UP = 1;

// Three choir parts singing a row of chords: the root low, the fifth, the
// third on top.
const choirOn = (chords, steps = BAR) => ({
  choirLow: sustained(chords, steps, 0, 3),
  choirMid: sustained(chords, steps, 2, 3),
  choirTop: sustained(chords, steps, 1, 4),
});

const CHOIR = { sample: 'choir', volume: 0.46, attack: 0.1, release: 0.4, reverb: 0.5 };
const kit = (volume, extra = {}) => ({ sample: 'rockKit', volume, ring: true, reverb: 0.14, humanize: { time: 0.003, volume: 0.12 }, ...extra });

// The loud half's tune, in four octaves.
const tuneOn = (hook) => ({
  trumpet: hook,
  trumpetTwo: hook,
  violinsTune: hook,
  piccolo: transpose(hook, 12),
  choirTune: transpose(hook, -12),
  violasTune: transpose(hook, -12),
  horns: transpose(hook, -24),
  trombone: fold(transpose(hook, -12), 64),
  tromboneLow: transpose(hook, -24),
});

export const TRAILER_DRAGON_THEME = {
  title: 'Race You to the Dragon',
  bpm: 160,
  stepsPerBeat: 4,
  loop: false,
  // Lots of real instruments at once, through a limiter (see songOutput in
  // src/audio/music.js), so it can be loud without the hits clipping.
  volume: 0.6,
  limit: 1.4,
  // The two beats before the drop, the finale and the dragon, and the beat
  // before the title: dead silence, hall and all (see `gaps` in
  // src/audio/music.js).
  gaps: [[13.5 * BAR, 14 * BAR], [24.5 * BAR, 25 * BAR], [32.5 * BAR, 33 * BAR], [34.25 * BAR, 34.5 * BAR]],

  instruments: {
    // --- The open and the hush: small, close things. ---
    hornsSoft: { sample: 'hornsSoft', volume: 0.5, attack: 0.08, release: 0.5, reverb: 0.6 },
    cellos: { sample: 'cellos', volume: 0.34, attack: 0.15, release: 0.5, reverb: 0.4, pan: -0.2 },
    pianoDeep: { sample: 'grandPiano', volume: 0.5, ring: true, reverb: 0.55 },
    soloViolin: { sample: 'soloViolin', volume: 0.4, attack: 0.06, release: 0.5, reverb: 0.6, pan: 0.1 },
    box: { sample: 'glock', volume: 0.2, ring: true, reverb: 0.65, pan: 0.1 },
    boxHarp: { sample: 'harp', volume: 0.22, ring: true, reverb: 0.55, pan: -0.15 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.16, attack: 0.3, release: 0.7, reverb: 0.5, pan: 0.25 },
    // The ground breathing: a real gust of wind, slowed right down.
    breath: { sample: 'windGust', volume: 0.5, ring: true, detune: -900, reverb: 0.4 },
    // Its heart.
    heart: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.4 },

    // --- The build: everything choked (each note stops dead), so the
    // silence before the drop really is silent. ---
    violinsBuild: { sample: 'violinsSpic', volume: 0.34, release: 0.06, reverb: 0.1, pan: 0.3, humanize: { time: 0.006, volume: 0.15 } },
    cellosBuild: { sample: 'cellosSpic', volume: 0.42, release: 0.06, reverb: 0.08, pan: -0.2, humanize: { time: 0.006, volume: 0.15 } },
    bassBuild: { sample: 'bassSpic', volume: 0.42, release: 0.06, reverb: 0.06 },
    trumpetBuild: { sample: 'trumpet', volume: 0.36, release: 0.1, reverb: 0.12, pan: -0.1 },
    tromboneBuild: { sample: 'trombone', volume: 0.5, release: 0.1, reverb: 0.1, pan: -0.15 },
    tubaBuild: { sample: 'tuba', volume: 0.48, release: 0.1, reverb: 0.08 },
    timpBuild: { sample: 'timpani', volume: 0.55, release: 0.08, reverb: 0.08 },
    taikoBuild: { sample: 'tenorDrum', drum: 'sample', volume: 0.58, release: 0.12, gate: 2.5, reverb: 0.08 },
    snareRoll: { sample: 'snare', drum: 'sample', volume: 0.2, release: 0.08, reverb: 0.08, humanize: { time: 0.003, volume: 0.25 } },
    swell: { sample: 'cymbalSwell', volume: 0.42, release: 0.04, reverb: 0.08 },

    // --- The tune: piccolo on top, the violins and two trumpets at pitch,
    // the violas, the choir and a trombone under them, the horns and a
    // second trombone under that. ---
    trumpet: { sample: 'trumpet', volume: 0.54, release: 0.1, reverb: 0.35, pan: 0.1 },
    trumpetTwo: { sample: 'trumpet', volume: 0.38, release: 0.1, reverb: 0.4, pan: -0.12, detune: 7, humanize: { time: 0.008, volume: 0.1 } },
    violinsTune: { sample: 'violins', volume: 0.38, attack: 0.02, release: 0.2, reverb: 0.4, pan: -0.2 },
    piccolo: { sample: 'piccolo', volume: 0.2, release: 0.1, reverb: 0.35, pan: 0.2 },
    horns: { sample: 'horns', volume: 0.6, release: 0.14, reverb: 0.35, pan: -0.1 },
    violasTune: { sample: 'violas', volume: 0.34, attack: 0.02, release: 0.2, reverb: 0.35, pan: -0.25 },
    choirTune: { sample: 'choir', volume: 0.56, attack: 0.03, release: 0.2, reverb: 0.45 },
    trombone: { sample: 'trombone', volume: 0.5, release: 0.14, reverb: 0.3, pan: -0.15 },
    tromboneLow: { sample: 'trombone', volume: 0.5, release: 0.14, reverb: 0.3, pan: 0.12, detune: -6 },
    cellosTune: { sample: 'cellosSpic', volume: 0.6, release: 0.1, reverb: 0.25, pan: -0.2, humanize: { time: 0.005, volume: 0.1 } },
    // --- Under it. ---
    tuba: { sample: 'tuba', volume: 0.55, release: 0.25, reverb: 0.25 },
    stabBrass: { sample: 'trombone', volume: 0.4, release: 0.08, reverb: 0.3, pan: 0.15 },
    stabHorns: { sample: 'horns', volume: 0.36, release: 0.08, reverb: 0.3, pan: -0.2 },
    choirLow: CHOIR,
    choirMid: CHOIR,
    choirTop: CHOIR,
    violins: { sample: 'violins', volume: 0.3, attack: 0.04, release: 0.4, reverb: 0.35, pan: 0.25 },
    violinsSpic: { sample: 'violinsSpic', volume: 0.36, release: 0.06, reverb: 0.25, pan: 0.3, humanize: { time: 0.006, volume: 0.15 } },
    violasSpic: { sample: 'violinsSpic', volume: 0.3, release: 0.06, reverb: 0.25, pan: -0.3, humanize: { time: 0.006, volume: 0.15 } },
    cellosSpic: { sample: 'cellosSpic', volume: 0.5, release: 0.06, reverb: 0.2, pan: -0.2, humanize: { time: 0.006, volume: 0.15 } },
    bassSpic: { sample: 'bassSpic', volume: 0.56, release: 0.06, reverb: 0.15 },
    piano: { sample: 'piano', volume: 0.46, ring: true, reverb: 0.3, humanize: { time: 0.008, volume: 0.15 } },
    timpani: { sample: 'timpani', volume: 0.66, ring: true, reverb: 0.3 },
    timpRoll: { sample: 'timpaniRoll', volume: 0.6, release: 0.3, reverb: 0.3 },
    // --- The kit. ---
    kitKick: kit(0.66, { reverb: 0.08 }),
    kitSnare: kit(0.5),
    kitGhost: kit(0.16),
    kitHat: kit(0.12, { pan: 0.25, humanize: { time: 0.004, volume: 0.3 } }),
    kitOpen: kit(0.16, { pan: 0.25 }),
    kitToms: kit(0.42, { pan: -0.15 }),
    kitCrash: kit(0.3, { reverb: 0.3, pan: -0.2 }),
    kitChina: kit(0.22, { reverb: 0.25, pan: 0.2 }),
    // --- The orchestra's drums. ---
    bassDrum: { sample: 'bassDrum', drum: 'sample', volume: 0.7, ring: true, reverb: 0.3 },
    bigDrum: { sample: 'concertBassDrum', drum: 'sample', volume: 0.6, ring: true, reverb: 0.35 },
    taiko: { sample: 'tenorDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.25, humanize: { time: 0.004, volume: 0.15 } },
    crash: { sample: 'crash', drum: 'sample', volume: 0.42, ring: true, reverb: 0.3 },
    anvil: { sample: 'anvil', drum: 'sample', volume: 0.3, ring: true, reverb: 0.4, pan: 0.2 },
    // The BRAAAM: low trombones, a tuba and horns on one note, each a
    // little out with the others.
    braam: { sample: 'trombone', volume: 0.8, release: 0.6, reverb: 0.45 },
    braamFlat: { sample: 'trombone', volume: 0.6, release: 0.6, reverb: 0.45, detune: -14, pan: -0.3 },
    braamLow: { sample: 'tuba', volume: 0.7, release: 0.6, reverb: 0.4, detune: 9 },
    braamHorn: { sample: 'horns', volume: 0.5, release: 0.6, reverb: 0.45, detune: 12, pan: 0.3 },
    impact: { sample: 'bassDrumDeep', drum: 'sample', volume: 1, ring: true, reverb: 0.4 },
    gong: { sample: 'gong', drum: 'sample', volume: 0.6, ring: true, reverb: 0.3 },
    kick: { drum: 'kick', volume: 0.5 },
    boom: { drum: 'boom', volume: 0.9 },
  },

  sections: {
    // Out of black, and no waiting: a low piano note and a breath of wind on
    // the first frame, a low string note, a heart that's already quick. The
    // dragon's motif at once on far horns, hanging on its leaning note. Just
    // before bar 1.25 the ground breathes (the slowed gust, the big drum);
    // a roll and a cymbal swell into the hit.
    open: {
      pianoDeep: put(3, { 0: 'F#1', 24: 'F#1' }),
      breath: put(3, { 0: 62, 19: 66 }),
      cellos: held('F#2', 3 * BAR),
      heart: put(3, { 4: 'x', 7: 'x', 12: 'x', 15: 'x', 20: 'x', 23: 'x', 28: 'x', 31: 'x', 34: 'x', 37: 'x', 40: 'x', 43: 'x' }),
      hornsSoft: tune('. . . . C#4 - B3 A3 | F#3 - - - - - E#3 - | - - - - - - - - |'),
      violinsTrem: [...rest(1), ...held('C#6', 2 * BAR)],
      soloViolin: [...rest(2), ...held('C#6', BAR)],
      timpRoll: [...rest(2), ...held(42, BAR)],
      bigDrum: put(3, { 20: 'x' }),
      taikoBuild: [...rest(2.5), ...hits('x.x.xxxx')],
      swell: swellInto(3),
    },

    // ONE HIT, and the hook straight in, low: cellos, horns and a trombone,
    // the basses and the kit driving under it. The second time the trumpet
    // and the violins take it, the strings racing.
    drive: {
      cellosTune: [...transpose(HOOK.slice(0, 4 * BAR), -24), ...transpose(HOOK.slice(4 * BAR), -24)],
      horns: transpose(HOOK, -24),
      tromboneLow: [...rest(4), ...transpose(HOOK.slice(4 * BAR), -24)],
      trumpet: [...rest(4), ...HOOK.slice(4 * BAR)],
      violinsTune: [...rest(4), ...HOOK.slice(4 * BAR)],
      violasTune: [...rest(4), ...transpose(HOOK.slice(4 * BAR), -12)],
      bassSpic: chordLine(twice(CHORDS), DIG, 1),
      cellosSpic: [...rest(4), ...chordLine(twice(B_CHORDS), DRIVE, 2)],
      violinsSpic: [...chordLine(twice(A_CHORDS), PEDAL_8, 4), ...arpeggio(twice(B_CHORDS), HALF, 4, RACE)],
      tuba: [...rest(4), ...sustained(B_CHORDS, BAR, 0, 2)],
      timpani: timp(CHORDS, T_POUND),
      kitKick: repeat(KICK_DRIVE, 8),
      kitSnare: [...repeat(SNARE_BACK, 7), ...SNARE_FILL],
      kitGhost: repeat(GHOSTS, 8),
      kitHat: [...repeat(HAT_8, 4), ...repeat(HAT_16, 4)],
      kitToms: [...rest(3), ...TOM_FILL, ...rest(3), ...TOM_FILL],
      kitCrash: [...CRASH_1, ...rest(3), ...CRASH_1, ...rest(3)],
      impact: [...HIT, ...rest(7)],
      boom: [...HIT, ...rest(3), ...HIT, ...rest(3)],
      gong: [...HIT, ...rest(7)],
      braam: [...held('F#2', 12), ...silent(4), ...rest(7)],
      braamLow: [...held('F#1', 12), ...silent(4), ...rest(7)],
      taiko: [...rest(4), ...repeat(TAIKO, 4)],
    },

    // The build: the motif's fall a step higher every half bar through the
    // low brass, a trumpet on top; toms, a roll getting tighter; a run up;
    // and two beats of nothing.
    build: {
      tromboneBuild: CLIMB,
      tubaBuild: transpose(CLIMB, -12),
      trumpetBuild: transpose(CLIMB, 12),
      violinsBuild: [...arpeggio('F#m F#m D D', HALF, 4, RACE), ...RUN_UP],
      cellosBuild: [...chordLine('F#m F#m', PEDAL_8, 2), ...chordLine('D D', PEDAL_16, 2), ...chordLine('C#', PEDAL_16, 2), ...silent(8)],
      bassBuild: [...chordLine('F#m F#m', PEDAL_8, 1), ...chordLine('D D', PEDAL_16, 1), ...chordLine('C#', PEDAL_16, 1), ...silent(8)],
      timpBuild: [...timp('F#m', [0, '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.']), ...timp('D', [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.']), ...timp('C#', PEDAL_16), ...silent(8)],
      snareRoll: [...hits('x.x.x.x. x.x.x.x.'), ...hits('xxxxxxxx xxxxxxxx'), ...hits('xxxxxxxx ........')],
      taikoBuild: [...hits('x..x..x. x..x..x.'), ...hits('x.x.x.x. x.x.x.x.'), ...hits('xxxxxxxx ........')],
      kitKick: [...K('x...x... x...x...'), ...K('x.x.x.x. x.x.x.x.'), ...K('xxxxxxxx ........')],
      kitToms: [...toms('........ ....3.4.'), ...toms('1.1.2.2. 3.3.4.4.'), ...toms('11223344 ........')],
      horns: [...sustained('F#m D', BAR, 0, 2), ...held('C#3', 8), ...silent(8)],
      swell: swellInto(3, 8),
    },

    // THE DROP. A gong, a BRAAAM and a crash on the downbeat; the hook on
    // two trumpets, the violins and the piccolo, with the violas, the choir,
    // the trombones and the horns under it in octaves; the rest of the brass
    // stabbing the 3-3-2; the strings racing; the kit flat out.
    drop: {
      ...tuneOn(HOOK),
      braam: [...held('F#2', 14), '.', '.', ...rest(7)],
      braamFlat: [...held('F#2', 14), '.', '.', ...rest(7)],
      braamLow: [...held('F#1', 14), '.', '.', ...rest(7)],
      braamHorn: [...held('F#3', 14), '.', '.', ...rest(7)],
      tuba: sustained(CHORDS, BAR, 0, 2),
      ...choirOn(CHORDS),
      stabBrass: [...rest(1), ...chordLine(twice(CHORDS_7), STAB, 2)],
      stabHorns: [...rest(1), ...chordLine(twice(CHORDS_7), STAB_5, 2)],
      violinsSpic: arpeggio(twice(CHORDS), HALF, 4, RACE),
      violasSpic: arpeggio(twice(CHORDS), HALF, 3, RACE_UP),
      cellosSpic: chordLine(twice(CHORDS), CHUG, 2),
      bassSpic: chordLine(twice(CHORDS), CHUG, 1),
      timpani: [...timp(CHORDS_7, T_POUND), ...rest(1)],
      timpRoll: [...rest(7), ...timpRoll('C#')],
      kitKick: [...repeat([...KICK_DROP, ...KICK_DROP_2], 4)],
      kitSnare: [...repeat(SNARE_BACK, 3), ...S('....x... ..x.xxxx'), ...repeat(SNARE_BACK, 3), ...S('....x... x.xxxxxx')],
      kitGhost: repeat(GHOSTS, 8),
      kitHat: repeat(HAT_16, 8),
      kitOpen: repeat(OPEN('......x. ......x.'), 8),
      kitToms: [...rest(7), ...toms('........ ....3344')],
      kitCrash: every(8, 2, CRASH_1),
      kitChina: [...rest(4), ...repeat(CHINA_24, 4)],
      taiko: repeat(TAIKO, 8),
      bigDrum: every(8, 2),
      crash: every(8, 4),
      gong: every(8, 8),
      impact: [...hits('x...x... ........'), ...rest(3), ...HIT, ...rest(3)],
      boom: [...hits('x...x... ........'), ...every(7, 2)],
      kick: repeat(hits('x....... x.......'), 8),
    },

    // The bottom drops out: one deep hit, then a low note, its heart, the
    // ground breathing twice, and the motif on one violin, a long way off,
    // left on its leaning note. Two beats of silence.
    hush: cutEnd({
      impact: [...HIT, ...rest(2)],
      boom: [...HIT, ...rest(2)],
      gong: [...HIT, ...rest(2)],
      pianoDeep: [...held('F#1', 2 * BAR), ...held('F#1', BAR)],
      cellos: held('F#2', 3 * BAR),
      heart: repeat(hits('x..x.... x..x....'), 3),
      breath: put(3, { 8: 65, 28: 66 }),
      soloViolin: [...silent(8), ...tune('C#5 - - - B4 - A4 - | F#4 - - - - - E#4 - | - - - -')],
      box: [...silent(8), ...tune('C#7 - - - B6 - A6 - | F#6 - - - - - E#6 - | - - - -')],
      violinsTrem: [...rest(1), ...held('C#6', 2 * BAR)],
      timpRoll: [...rest(2), ...held(42, 8), ...silent(8)],
    }, 8),

    // Up a semitone, and everything there is: the hook again with the piano
    // hammering, the anvil on the off-beats, the kit in double time. In the
    // last bar the motif alone as four blows, and then nothing.
    finale: shiftSection(cutEnd({
      ...tuneOn(HOOK_STOP),
      braam: [...held('F#2', 14), '.', '.', ...rest(3), ...held('F#2', 14), '.', '.', ...rest(3)],
      braamFlat: [...held('F#2', 14), '.', '.', ...rest(7)],
      braamLow: [...held('F#1', 14), '.', '.', ...rest(3), ...held('F#1', 14), '.', '.', ...rest(3)],
      braamHorn: [...held('F#3', 14), '.', '.', ...rest(7)],
      tuba: [...sustained(CHORDS_7, BAR, 0, 2), ...rest(1)],
      choirLow: [...sustained(CHORDS_7, BAR, 0, 3), ...rest(1)],
      choirMid: [...sustained(CHORDS_7, BAR, 2, 3), ...rest(1)],
      choirTop: [...sustained(CHORDS_7, BAR, 1, 4), ...rest(1)],
      stabBrass: [...rest(1), ...chordLine(twice('D A C# F#m D G'), STAB, 2), ...rest(1)],
      stabHorns: [...rest(1), ...chordLine(twice('D A C# F#m D G'), STAB_5, 2), ...rest(1)],
      piano: [...chordLine(twice(CHORDS_7), HAMMER, 3), ...rest(1)],
      violinsSpic: [...arpeggio(twice(CHORDS_7), HALF, 4, RACE), ...rest(1)],
      violasSpic: [...arpeggio(twice(CHORDS_7), HALF, 3, RACE_UP), ...rest(1)],
      cellosSpic: [...chordLine(twice(CHORDS_7), PEDAL_16, 2), ...rest(1)],
      bassSpic: [...chordLine(twice(CHORDS_7), CHUG, 1), ...rest(1)],
      timpani: [...timp(CHORDS_7, T_GALLOP), ...rest(1)],
      timpBuild: [...rest(7), ...timp('C#', [0, '.', 0, '.', 0, '.', 0, '.']), ...silent(8)],
      kitKick: [...repeat(KICK_FAST, 7), ...K('x.x.x.x. ........')],
      kitSnare: [...repeat(SNARE_FAST, 3), ...S('..x...x. x.xxxxxx'), ...repeat(SNARE_FAST, 2), ...S('x.x.xxxx xxxxxxxx'), ...S('x.x.x.x. ........')],
      kitHat: [...repeat(HAT_8, 7), ...rest(1)],
      kitToms: [...rest(3), ...toms('........ ......34'), ...rest(2), ...TOM_FILL_BAR, ...toms('4.4.4.4. ........')],
      kitCrash: [...every(7, 1, CRASH_1), ...CRASH('x.x.x.x. ........')],
      kitChina: [...repeat(CHINA_24, 7), ...rest(1)],
      anvil: [...repeat(hits('....x... ....x...'), 7), ...rest(1)],
      taiko: [...repeat(TAIKO_16, 7), ...rest(1)],
      taikoBuild: [...rest(7), ...FOUR],
      snareRoll: [...rest(7), ...FOUR],
      bigDrum: [...every(7, 1), ...rest(1)],
      crash: [...every(7, 2), ...rest(1)],
      gong: [...HIT, ...rest(7)],
      impact: [...hits('x...x... ........'), ...rest(3), ...HIT, ...rest(3)],
      boom: [...every(7, 1), ...FOUR],
      kick: [...repeat(hits('x...x... x...x...'), 7), ...FOUR],
      pianoDeep: [...chordLine('F#m D A C# F#m D', [0, ...Array(15).fill('.')], 1), ...rest(2)],
    }, 8), UP),

    // The dragon: ONE NOTE, as low as everything goes, a tritone snarling
    // over it, a roll under it; cut dead a beat before the title.
    slam: shiftSection(cutEnd({
      braam: held('F#2', 1.5 * BAR),
      braamFlat: held('F#2', 1.5 * BAR),
      braamLow: held('F#1', 1.5 * BAR),
      braamHorn: held('C3', 1.5 * BAR),
      tromboneLow: held('G2', 1.5 * BAR),
      tuba: held('F#1', 1.5 * BAR),
      horns: held('C#3', 1.5 * BAR),
      cellosSpic: chordLine('F# F# F#', PEDAL_16, 2),
      bassSpic: chordLine('F# F# F#', PEDAL_16, 1),
      choirLow: held('F#2', 1.5 * BAR),
      choirMid: held('C3', 1.5 * BAR),
      pianoDeep: held('F#1', 1.5 * BAR),
      timpRoll: held(42, 1.5 * BAR),
      violinsTrem: held('G5', 1.5 * BAR),
      impact: [...HIT, ...silent(8)],
      boom: [...HIT, ...silent(8)],
      gong: [...HIT, ...silent(8)],
      bigDrum: [...HIT, ...silent(8)],
      crash: [...HIT, ...silent(8)],
      kitChina: [...CHINA('x....... ........'), ...silent(8)],
      kitToms: [...toms('4...4... 4.4.4444'), ...toms('44444444')],
      kick: [...HIT, ...silent(8)],
    }, 4), UP),

    // ONE HIT, for the title: the whole orchestra and the choir on one note
    // and its fifth, held, a roll dying away under it; a second hit a bar
    // later; the motif once on the music box, slow, and this time its
    // leaning note comes home. A full stop.
    title: shiftSection(trimTo({
      trumpet: [...held('F#5', 2 * BAR), ...rest(2)],
      trumpetTwo: [...held('C#5', 2 * BAR), ...rest(2)],
      violinsTune: [...held('F#5', 2.5 * BAR), ...rest(1.5)],
      horns: [...held('F#3', 2 * BAR), ...rest(2)],
      trombone: [...held('C#3', 2 * BAR), ...rest(2)],
      tromboneLow: [...held('F#2', 2 * BAR), ...rest(2)],
      braam: [...held('F#2', 2 * BAR), ...rest(2)],
      braamFlat: [...held('F#2', 2 * BAR), ...rest(2)],
      braamLow: [...held('F#1', 2 * BAR), ...rest(2)],
      tuba: [...held('F#1', 2 * BAR), ...rest(2)],
      choirLow: [...held('F#3', 2.5 * BAR), ...rest(1.5)],
      choirMid: [...held('C#4', 2.5 * BAR), ...rest(1.5)],
      choirTop: [...held('F#4', 2.5 * BAR), ...rest(1.5)],
      cellos: [...held('F#2', 3 * BAR), ...rest(1)],
      cellosSpic: [...chordLine('F# F# F# F#', PEDAL_16, 2), ...rest(2)],
      bassSpic: [...chordLine('F# F# F# F#', PEDAL_16, 1), ...rest(2)],
      pianoDeep: [...held('F#1', 3 * BAR), ...held('F#1', BAR)],
      timpRoll: [...held(42, 2 * BAR), ...rest(2)],
      box: [...rest(1), ...tune('C#7 - B6 A6 F#6 - - - | E#6 - - - - - - - | F#6 - - -')],
      boxHarp: [...rest(1), ...tune('C#5 - B4 A4 F#4 - - - | E#4 - - - - - - - | F#4 - - -')],
      bigDrum: [...HIT, ...HIT, ...rest(1), ...hits('x.......')],
      taiko: [...HIT, ...HIT, ...rest(2)],
      gong: [...HIT, ...rest(3)],
      impact: [...HIT, ...HIT, ...rest(1), ...hits('x.......')],
      crash: [...HIT, ...HIT, ...rest(2)],
      kitCrash: [...CRASH_1, ...CRASH_1, ...rest(2)],
      kitKick: [...K('x....... ........'), ...K('x....... ........'), ...rest(2)],
      kitSnare: [...S('x....... ........'), ...S('x....... ........'), ...rest(2)],
      kick: [...HIT, ...HIT, ...rest(2)],
      boom: [...HIT, ...HIT, ...rest(1), ...hits('x.......')],
    }, 3.5 * BAR), UP),
  },

  order: ['open', 'drive', 'build', 'drop', 'hush', 'finale', 'slam', 'title'],
};

// Every track of a section has to be the section's length: a miscounted bar
// would slide everything after it off the trailer's cuts.
const LENGTHS = { open: 3, drive: 8, build: 3, drop: 8, hush: 3, finale: 8, slam: 1.5, title: 3.5 };
for (const [name, bars] of Object.entries(LENGTHS)) {
  for (const [track, steps] of Object.entries(TRAILER_DRAGON_THEME.sections[name])) {
    if (!TRAILER_DRAGON_THEME.instruments[track]) throw new Error(`Race You to the Dragon: ${name}.${track} has no instrument`);
    if (steps.length !== bars * BAR) throw new Error(`Race You to the Dragon: ${name}.${track} is ${steps.length} steps, not ${bars * BAR}`);
  }
}
