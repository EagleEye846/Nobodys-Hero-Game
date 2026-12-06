import {
  melody, repeat, midi, sustained, rest as restBars, held, chordLine, tight, scatter, transpose,
} from './parts/chapter6.js';

// "Hands in the Clay" (draft, 26 November 2026): the song for the Kilnworks, chapter 6's eighth area. The
// town's brick and pottery works on the clay flats: bottle kilns like great jars, a field of chimneys, the
// pits, the drying sheds. Grey ash over everything, but red clay and brick wherever the wind has scoured it,
// and the kilns still warm. Work stopped in the middle of an afternoon. So this is a WORK SONG with nobody
// left to sing it: warm, swung, a pulse you could tread clay to. Soft all the same (no loud cellos, no brass
// on top, no drum kit): the only drums are the pots.
//
// THE POTS: a clay drum (the `clayDrum` recordings: a clay goblet drum's deep note, its ringing edge, a slap
// and a tap, and two log drums) plays the pulse the whole way, swung, heavy then light: tread, and turn.
//
// THE CALL (sing it): one voice, a clarinet, low: the chapter's EMBER CELL (parts/chapter6.js) in A, climbing
// like the first line of a work song: A B C E, and a turn, D E; then down off the F sharp (the Dorian sixth,
// the warm note: the clay is red under the grey).
// THE ANSWER: the crew, two bars, the same every time, the way a crew's line is: E D C, A. The last answer of
// each verse is the cell's sigh, F falling to E over F major and E (the one borrowed colour), so the whole
// cell is there, but it takes two to sing it.
//
// B (the firing): C major, an oboe over the pots, long and easy: the kilns alight, the yard full.
// C (the middle of an afternoon): the pots stop half way through a bar. A piano gives the call, alone, and
// nobody answers: two bars of the kiln's glow and nothing. It calls again; the answer comes, far off, hummed.
// Then the pots pick the tread back up, and the payoff: everybody.
//
// A Dorian (the F sharp), F major and E borrowed for the sigh; C major in B. 12/8 at 88 (a dotted quarter a
// beat; one step a triplet 8th, 12 to a bar; a bar is about 2.7 s). The intro plays once (2 bars); then it
// loops from A, 42 bars, about 1m55s:
//   intro  2  the pots alone
//   A      8  THE CALL on the clarinet, THE ANSWER plucked, a harp treading under
//   A1     8  the call with an oboe over it; the answer hummed as well; a shaker
//   B      8  THE FIRING: C major, the oboe, then a solo violin over it
//   C      8  THE MIDDLE OF AN AFTERNOON: the pots stop; the call unanswered; then answered, far off
//   A2     8  THE PAYOFF: clarinet and violin call, everybody answers
//   tail   2  the pots, round to A

const BAR = 12;
const tune = (text) => melody(text, 1);   // each token a triplet 8th: 12 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Hands in the Clay', name, section, bars, BAR);

// --- Harmony, a bar each ---
const A_CHORDS = 'Am D Am G Am D F E';
const B_CHORDS = 'C G Am F C G F E';

// --- THE CALL (bars 1-2 and 5-6) and THE ANSWER (bars 3-4 and 7-8) ---
const CALL = tune(`
  A3 - B3 C4 - E4 - - D4 E4 - - | F#4 - E4 D4 - A3 - - - . . . | . . . . . . . . . . . . | . . . . . . . . . . . . |
  A3 - B3 C4 - E4 - - G4 E4 - - | F#4 - - A4 - F#4 E4 - - . . . | . . . . . . . . . . . . | . . . . . . . . . . . . |
`);
const ANSWER = tune(`
  . . . . . . . . . . . . | . . . . . . . . . . . . | E4 - - D4 - C4 A3 - - - - . | B3 - - A3 - G3 A3 - - - . . |
  . . . . . . . . . . . . | . . . . . . . . . . . . | A3 - C4 F4 - - - - - - - - | E4 - - - - - - - - . . . |
`);
// The call with nobody answering: its first two bars, then nothing.
const CALL_ALONE = CALL.slice(0, 4 * BAR);
const ANSWER_FAR = ANSWER.slice(4 * BAR);

// --- THE FIRING (B): C major ---
const FIRING = tune(`
  E4 - - - - - G4 - - - - - | D4 - - - - - B3 - - D4 - - | C4 - - - - - E4 - - A4 - - | A4 - - G4 - - F4 - - - - - |
  E4 - - - - - G4 - - C5 - - | B4 - - - - - G4 - - D5 - - | C5 - - A4 - - F4 - - A4 - - | G#4 - - - - - E4 - - - . . |
`);
// The violin over its second half: long notes.
const FIRING_OVER = tune(`
  . . . . . . . . . . . . | . . . . . . . . . . . . | . . . . . . . . . . . . | . . . . . . . . . . . . |
  G5 - - - - - - - - E5 - - | D5 - - - - - - - - G5 - - | E5 - - - - - C5 - - - - - | B4 - - - - - - - - - . . |
`);

// --- THE POTS, a bar each: 60 the deep note, 61 the same soft, 62 the ringing edge, 63 a slap, 64 and 65
// taps, 66 and 67 the log drums ---
const TREAD = [60, '.', '.', 62, '.', 65, 61, '.', '.', 62, '.', '.'];
const TREAD_TURN = [60, '.', '.', 62, '.', 65, 61, '.', 65, 62, '.', 63];
const TAPS = ['.', '.', 65, '.', '.', '.', '.', '.', 64, '.', '.', 65];
const LOGS = [66, '.', '.', '.', '.', '.', '.', '.', 67, 67, '.', '.'];
const LOGS_ONE = [66, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.'];
const pots = (bars) => Array.from({ length: bars }, (_, i) => (i % 2 ? TREAD_TURN : TREAD)).flat();
const logs = (bars) => Array.from({ length: bars }, (_, i) => (i % 2 ? LOGS : LOGS_ONE)).flat();
// The bar the work stops in: the tread, half of it, and nothing.
const STOPPED = [60, '.', '.', 62, '.', 65, '.', '.', '.', '.', '.', '.'];
const SHAKE = ['x', '.', 'x', 'x', '.', 'x', 'x', '.', 'x', 'x', '.', 'x'];

// --- The harp treading: the root, the fifth, the octave on the beats; and the plucked chord under the answer ---
const WALK = [0, '-', '-', 7, '-', '-', 12, '-', '-', 7, '-', '-'];
const walk = (chords) => chordLine(chords, WALK, 2).map((n) => (typeof n === 'number' && n < 40 ? n + 12 : n));
const OFF = ['.', '.', '.', 'third', '.', '.', '.', '.', '.', 7, '.', '.'];
const off = (chords) => chordLine(chords, OFF, 4);
const ONE = [0, '-', '-', '-', '-', '-', '.', '.', '.', '.', '.', '.'];
const one = (chords) => chordLine(chords, ONE, 3);

export const KILNWORKS_THEME = {
  title: 'Hands in the Clay',
  bpm: 88,
  stepsPerBeat: 3,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.45,

  instruments: {
    // The one voice, and who sings over it.
    clarinet: { sample: 'clarinet', volume: 0.24, attack: 0.05, release: 0.5, reverb: 0.45, pan: -0.1, humanize: { time: 0.012, volume: 0.1 } },
    oboe: { sample: 'oboe', volume: 0.13, attack: 0.06, release: 0.5, reverb: 0.5, pan: 0.2, humanize: { time: 0.012, volume: 0.1 } },
    fiddle: { sample: 'soloViolin', volume: 0.12, attack: 0.12, release: 0.8, reverb: 0.55, pan: 0.15, muffle: 4200, humanize: { time: 0.012, volume: 0.1 } },
    piano: { sample: 'grandPiano', volume: 0.26, ring: true, muffle: 2800, reverb: 0.6, pan: -0.05, humanize: { time: 0.016, volume: 0.12 } },
    // The crew: plucked, then hummed.
    crew: { sample: 'cellosPizz', volume: 0.15, ring: true, reverb: 0.4, pan: 0.1, humanize: { time: 0.012, volume: 0.12 } },
    crewHigh: { sample: 'violinsPizz', volume: 0.1, ring: true, reverb: 0.4, pan: 0.25, humanize: { time: 0.012, volume: 0.12 } },
    hum: { sample: 'choir', volume: 0.12, attack: 0.12, release: 0.8, reverb: 0.6, pan: 0, muffle: 2600 },
    humFar: { sample: 'choir', volume: 0.07, attack: 0.3, release: 1.2, reverb: 0.8, pan: 0.2, muffle: 1800 },
    violas: { sample: 'violas', volume: 0.07, attack: 0.9, release: 1.5, reverb: 0.6, pan: -0.2, muffle: 1600 },
    horns: { sample: 'hornsSoft', volume: 0.05, attack: 0.9, release: 1.4, reverb: 0.65, pan: -0.25, muffle: 1300 },
    // The kiln's glow.
    glow: { sample: 'vibesBowed', volume: 0.06, attack: 0.9, release: 1.8, reverb: 0.7, pan: 0.1, muffle: 2400 },
    harp: { sample: 'harp', volume: 0.17, ring: true, reverb: 0.45, pan: -0.2, humanize: { time: 0.01, volume: 0.12 } },
    off: { sample: 'harp', volume: 0.08, ring: true, reverb: 0.45, pan: 0.25, humanize: { time: 0.012, volume: 0.15 } },
    // THE POTS (each note its own recording).
    pots: { sample: 'clayDrum', volume: 0.14, ring: true, reverb: 0.3, pan: -0.05, humanize: { time: 0.008, volume: 0.18 } },
    taps: { sample: 'clayDrum', volume: 0.06, ring: true, reverb: 0.35, pan: 0.3, humanize: { time: 0.01, volume: 0.3 } },
    logs: { sample: 'clayDrum', volume: 0.2, ring: true, reverb: 0.45, pan: -0.3, humanize: { time: 0.01, volume: 0.2 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.05, ring: true, reverb: 0.3, pan: 0.35, humanize: { time: 0.008, volume: 0.35 } },
  },

  sections: {
    intro: fit('intro', {
      pots: pots(2),
      taps: [...rest(1), ...TAPS],
      logs: LOGS_ONE.concat(rest(1)),
    }, 2),

    A: fit('A', {
      clarinet: CALL,
      crew: transpose(ANSWER, -12),
      crewHigh: ANSWER,
      harp: walk(A_CHORDS),
      pots: pots(8),
      taps: repeat(TAPS, 8),
      logs: [...rest(4), ...logs(4)],
    }, 8),

    A1: fit('A1', {
      clarinet: CALL,
      oboe: transpose(CALL, 12),
      crew: transpose(ANSWER, -12),
      crewHigh: ANSWER,
      hum: ANSWER,
      harp: walk(A_CHORDS),
      off: off(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      pots: pots(8),
      taps: repeat(TAPS, 8),
      logs: logs(8),
      shaker: repeat(SHAKE, 8),
    }, 8),

    B: fit('B', {
      oboe: FIRING,
      fiddle: FIRING_OVER,
      harp: walk(B_CHORDS),
      off: off(B_CHORDS),
      glow: sustained(B_CHORDS, BAR, 2, 4),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      pots: pots(8),
      taps: repeat(TAPS, 8),
      logs: logs(8),
    }, 8),

    // The pots stop half way through the first bar.
    C: fit('C', {
      pots: [...STOPPED, ...rest(6), ...TREAD_TURN],
      piano: [...CALL_ALONE, ...CALL_ALONE],
      humFar: [...rest(4), ...ANSWER_FAR],
      glow: sustained('Am D Am Am Am D F E', BAR, 1, 4),
      harp: [...rest(4), ...one('Am D F E')],
      violas: [...rest(6), ...sustained('F E', BAR, 0, 3)],
      taps: scatter(8, BAR, [[2, 3, 'F4'], [3, 8, 'E4'], [3, 9, 'F4'], [6, 6, 'F4'], [7, 3, 'E4'], [7, 8, 'F4']]),
    }, 8),

    A2: fit('A2', {
      clarinet: CALL,
      fiddle: transpose(CALL, 12),
      crew: transpose(ANSWER, -12),
      crewHigh: ANSWER,
      hum: ANSWER,
      humFar: transpose(ANSWER, 12),
      harp: walk(A_CHORDS),
      off: off(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      horns: sustained(A_CHORDS, BAR, 0, 2),
      glow: sustained(A_CHORDS, BAR, 2, 4),
      pots: pots(8),
      taps: repeat(TAPS, 8),
      logs: logs(8),
      shaker: repeat(SHAKE, 8),
    }, 8),

    tail: fit('tail', {
      pots: pots(2),
      taps: repeat(TAPS, 2),
      harp: walk('Am Am'),
      violas: [...held(midi('E3'), 2 * BAR - 2), '.', '.'],
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
