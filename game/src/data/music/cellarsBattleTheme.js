import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, fills, stopdown, scatter,
} from './parts/chapter7.js';
import { ORCHESTRA } from './parts/usurper.js';

// "And Sinker" (draft, 12 December 2026): the fights in chapter 7's indoor secrets (the flooded cellars
// under Whitewall first, the dry riverbed under the temple hill later). What comes after hook and line.
// Quick, sharp and a little murky: low plucks with an echo on them, a pulse that never lets go, and a tune
// that keeps dropping out from under you. In the minor all the way: it bangs, it does not grin.
//
// THE HOOK is the cellars' own tune ("Petals Down the Grate", cellarsTheme.js: A - E G - A | C - A D), which
// is the Moat's hook upside down, here PULLED TIGHT the way "Hook, Line and Scarper" pulls the Moat's: out of
// the lilting six and into a hard four, three and three and two (A.. E.. G A | C.. A.. D), and cut off short
// at the end of every second bar. It drops a fourth before it does anything else: that is the sinker.
// Then the same shape from D, higher, and a walk down to a hard A major. The second ending goes over the
// top, and in bar 15 comes THE PLUG PULLED: an E flat major chord, a half step above home, where nothing
// should be, and the tune falls straight down it (E flat, B flat, G, E flat) and lands on D. (The Moat's fight
// song has its swipe in the same place, a half step above its own home.)
//
// THE PULSE underneath: low strings bowed short in 8ths, leaning on the three, three and two with an octave
// jump; violins above running root, fifth, octave in threes against the bar. A plucked bass on the lean.
// THE MURK: a plucked echo (plucked violins and plucked cellos through a delay a dotted 8th long), and single
// high bell drips with a long echo, never on the beat. A wooden tock off the beat: something knocking in
// a pipe.
//
// THE DRUMS: big drums on the three, three and two; a small drum between, and its two words back where the
// hook stops short; a snare on two and four.
//
// D minor, with the one E flat chord. 4/4 at 152 (one step a 16th, 16 to a bar; a bar is 1.58 s). The intro
// plays once (4 bars); then it loops from A, 64 bars, about 1m41s:
//   intro  4  THE MURK alone: the low plucked pulse, drips; the drums come up under it
//   A     16  THE HOOK, both endings, on an oboe, a low clarinet and plucked violins; the drums answer
//   B     16  THE LONG DRAIN: a long tune on the clarinet and soft horns; the pulse plucked, the drums on half
//   G      4  THE WIND-UP: the hook in pieces over a held A; the drums fill the gaps
//   D     16  THE DROP: the hook on trumpets, violins and oboe; the bass drum on every beat
//   K      4  THE BREAK: the hook alone, slow and low, plucked; a beat of nothing
//   Z      8  the second ending once more, everybody, bells on the hook and the plug; round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('And Sinker', name, section, bars, BAR);
const first = (bars) => ['x', ...Array(bars * BAR - 1).fill('.')];
const beat = (pattern, bars) => repeat(hits(pattern), bars);

// --- Harmony, a bar each. Bar 7 of the second ending is the plug pulled (E flat). ---
const H1_CHORDS = 'Dm Dm Bb A Gm Dm Gm A';
const H2_CHORDS = 'Dm Dm Bb A Gm Dm Eb Dm';
const H_CHORDS = `${H1_CHORDS} ${H2_CHORDS}`;
const B_CHORDS = 'Gm Gm Dm Dm Bb Bb A A  Gm Gm Dm Dm Bb C Dm A';

// --- THE HOOK, one token an 8th. It stops short in bars 2, 4 and 6: the small drum answers there. ---
const HOOK_TOP = 'A5 - - E5 - - G5 A5 | C6 - - A5 - - D6 . | Bb5 - - F5 - - G5 A5 | G5 - - E5 - - C#5 . |';
const HOOK_1 = tune(`
  ${HOOK_TOP}
  D6 - - Bb5 - - C6 D6 | F6 - - D6 - - A5 . | Bb5 - A5 G5 - F5 E5 - | A5 - - - E5 - A5 C#6 |
`);
const HOOK_2 = tune(`
  ${HOOK_TOP}
  D6 - - Bb5 - - C6 D6 | F6 - - D6 - - F6 . | Eb6 - - Bb5 - - G5 Eb5 | D5 - - - . . . . |
`);
const HOOK = [...HOOK_1, ...HOOK_2];

// --- THE LONG DRAIN (B): long notes, the water going somewhere you cannot see ---
const DRAIN = tune(`
  D5 - - - G5 - - - | Bb5 - - - - - A5 G5 | F5 - - - D5 - - - | A4 - - - - - . . |
  D5 - - - F5 - - - | Bb5 - - - - - C6 D6 | C#6 - - - A5 - - - | E5 - - - - - . . |
  D5 - - - G5 - - - | Bb5 - - - - - A5 G5 | F5 - - - D5 - - - | A4 - - - - - . . |
  F5 - - - Bb5 - - - | G5 - - - C6 - - - | D6 - - - C6 - A5 - | E5 - - - - - C#5 - |
`);

// --- THE WIND-UP (G): the hook in pieces over a held A; the gaps are the drums' ---
const PIECES = tune(`
  A5 - - E5 - - . . | . . . . . . . . | A5 - - E5 - - G5 A5 | C#6 - - A5 - - E6 - |
`);

// --- THE BREAK (K): the hook slow (a token half a bar), four bars ---
const SLOW_HOOK = melody('A3 E3 | G3 A3 | C4 A3 | D3 -', 8);

// --- THE PULSE: 8ths, an octave jump on the three, three and two ---
const PULSE = [0, '.', 0, '.', 0, '.', 12, '.', 0, '.', 0, '.', 12, '.', 7, '.'];
const pulse = (chords, octave = 2) => chordLine(chords, PULSE, octave);
// The violins above: root, fifth, octave in threes against the bar.
const RUN = [0, '.', 7, '.', 12, '.', 0, '.', 7, '.', 12, '.', 7, '.', 12, '.'];
const run = (chords, octave = 4) => chordLine(chords, RUN, octave);
// The bass on the lean: long, long, short.
const PUSH = [0, '-', '-', '-', '-', '.', 0, '-', '-', '-', '-', '.', 0, '-', 7, '-'];
const push = (chords, octave = 2) => chordLine(chords, PUSH, octave);
const LONG = [0, '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '.', 7, '-', '-', '.'];
// Brass stabs for the drop, on the lean.
const STAB = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '.', '.', '.'];
const stab = (chords, octave) => chordLine(chords, STAB, octave);

// --- Drums ---
const DRUM = 'x.....x.....x...';         // three, three and two
const DRUM_TURN = 'x.....x...x.xxxx';
const drum = (bars) => fills(hits(DRUM), hits(DRUM_TURN), bars, 4);
const HIGH = '..x.....x.....x.';         // the small drum between
const HIGH_ANSWER = '..x.....x...x.xx';  // and its two words back, where the hook stops short
const high = (bars) => fills(hits(HIGH), hits(HIGH_ANSWER), bars, 2);
const SNARE = '....x.......x...';
const SNARE_TURN = '....x.......xxxx';
const snare = (bars) => fills(hits(SNARE), hits(SNARE_TURN), bars, 4);
const KICK = 'x.......x.......';
const KICK_FOUR = 'x...x...x...x...';
const SHAKE = 'x.x.x.x.x.x.x.x.';
// The wooden tock (the clay drum's low log, note 66) off the beat: something knocking in a pipe.
const tock = (bars, pattern = '..........x.....') => repeat(hits(pattern).map((h) => (h === 'x' ? 66 : h)), bars);
// The drips: [bar, step, note], never on the beat.
const drips = (bars, events) => scatter(bars, BAR, events.filter(([bar]) => bar < bars));
const DRIPS = [
  [0, 11, 'A6'], [2, 7, 'D7'], [3, 13, 'E7'], [5, 3, 'A6'], [6, 9, 'F7'], [8, 11, 'D7'],
  [10, 5, 'A6'], [11, 13, 'E7'], [13, 7, 'D7'], [14, 3, 'Bb6'], [15, 11, 'A6'],
];
// Bells on the hook where it says it, and on the plug, an octave up.
const HOOK_BELLS = transpose(tune(`
  A5 - - E5 - - G5 A5 | C6 - - A5 - - D6 . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | Eb6 - - Bb5 - - G5 Eb5 | D5 - - - . . . . |
`), 12);

export const CELLARS_BATTLE_THEME = {
  title: 'And Sinker',
  bpm: 152,
  stepsPerBeat: 4,
  // Level with the other fight songs (tools/loudnessCheck.html).
  volume: 1.05,

  instruments: {
    // The tune.
    oboe: { sample: 'oboe', volume: 0.32, attack: 0.02, release: 0.15, reverb: 0.4, pan: 0.1, humanize: { time: 0.006, volume: 0.08 } },
    reed: { sample: 'clarinet', volume: 0.3, attack: 0.02, release: 0.18, reverb: 0.4, pan: -0.1, humanize: { time: 0.006, volume: 0.08 } },
    snap: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.3, pan: 0.2, echo: { time: 0.296, feedback: 0.3, mix: 0.28 }, humanize: { time: 0.005, volume: 0.12 } },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.3 },
    horns: { ...ORCHESTRA.horns, volume: 0.3 },
    hornsSoft: { ...ORCHESTRA.hornsSoft, volume: 0.3, attack: 0.08 },
    bells: { sample: 'glock', volume: 0.12, ring: true, reverb: 0.45, pan: 0.3 },
    // The pulse.
    race: { ...ORCHESTRA.race, volume: 0.22 },
    pound: { ...ORCHESTRA.pound, volume: 0.34 },
    bones: { ...ORCHESTRA.trombones, volume: 0.32, release: 0.08 },
    // The murk: low plucks through a dotted-8th echo, and the drips.
    pluck: { sample: 'cellosPizz', volume: 0.3, ring: true, reverb: 0.35, pan: -0.2, echo: { time: 0.296, feedback: 0.35, mix: 0.3 }, humanize: { time: 0.005, volume: 0.12 } },
    drip: { sample: 'glock', volume: 0.07, ring: true, reverb: 0.6, pan: 0.35, echo: { time: 0.296, feedback: 0.5, mix: 0.45 } },
    // Underneath.
    bass: { sample: 'bassPizz', volume: 0.4, ring: true, reverb: 0.2, humanize: { time: 0.005, volume: 0.1 } },
    basses: { ...ORCHESTRA.basses, volume: 0.42 },
    violas: { sample: 'violas', volume: 0.14, attack: 0.3, release: 0.8, reverb: 0.5, pan: 0.2 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.2, attack: 0.1 },
    // The drums, up front.
    drum: { ...ORCHESTRA.taiko, volume: 0.5 },
    high: { ...ORCHESTRA.taikoHigh, volume: 0.32 },
    tock: { sample: 'clayDrum', volume: 0.16, ring: true, reverb: 0.4, pan: -0.3, humanize: { time: 0.004, volume: 0.2 } },
    snare: { ...ORCHESTRA.snare, volume: 0.22 },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.1, ring: true, reverb: 0.2, pan: -0.3, humanize: { time: 0.005, volume: 0.3 } },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.2 },
    crash: { ...ORCHESTRA.crash, volume: 0.22 },
  },

  sections: {
    // THE MURK alone: the low plucked pulse and the drips; the drums come up under it.
    intro: fit('intro', {
      pluck: pulse('Dm Dm Dm Dm', 3),
      drip: drips(4, [[0, 7, 'A6'], [1, 13, 'D7'], [3, 5, 'A6']]),
      bass: [...rest(2), ...push('Dm Dm')],
      tock: [...rest(1), ...tock(3)],
      kick: [...rest(2), ...beat(KICK, 2)],
      drum: [...rest(2), ...hits(DRUM), ...hits(DRUM_TURN)],
      high: [...rest(3), ...hits(HIGH_ANSWER)],
    }, 4),

    // THE HOOK, both endings, on an oboe, a low clarinet and plucked violins.
    A: fit('A', {
      oboe: HOOK,
      reed: transpose(HOOK, -12),
      snap: HOOK,
      pound: pulse(H_CHORDS),
      pluck: pulse(H_CHORDS, 3),
      bass: push(H_CHORDS),
      drip: drips(16, DRIPS),
      drum: drum(16),
      high: high(16),
      tock: tock(16),
      shaker: beat(SHAKE, 16),
      kick: beat(KICK, 16),
    }, 16),

    // THE LONG DRAIN: the pulse plucked, with its echo; the big drums on one and the last lean only.
    B: fit('B', {
      reed: DRAIN,
      hornsSoft: transpose(DRAIN, -12),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      cellos: sustained(B_CHORDS, BAR, 0, 2),
      pluck: pulse(B_CHORDS, 3),
      snap: run(B_CHORDS),
      bass: chordLine(B_CHORDS, LONG, 2),
      drip: drips(16, DRIPS),
      drum: beat('x...........x...', 16),
      tock: tock(16),
      shaker: beat(SHAKE, 16),
    }, 16),

    // THE WIND-UP: the pulse on a held A; the hook in pieces; the drums fill the gaps.
    G: fit('G', {
      oboe: PIECES,
      reed: transpose(PIECES, -12),
      snap: PIECES,
      race: run('A A A A'),
      pound: pulse('A A A A'),
      basses: chordLine('A A A A', PUSH, 2),
      drum: [...hits('x...............'), ...hits('x.....x...x.xxxx'), ...hits(DRUM), ...hits('x.x.x.x.xxxxxxxx')],
      high: [...hits('................'), ...hits('..x.x...x.xx..xx'), ...hits(HIGH), ...hits('..xx..xx..xx..xx')],
      snare: [...rest(3), ...hits('x...x...x.x.xxxx')],
      tock: tock(4),
    }, 4),

    // THE DROP: the hook on trumpets, violins and oboe; the bass drum on every beat.
    D: fit('D', {
      trumpets: transpose(HOOK, -12),
      violins: HOOK,
      oboe: HOOK,
      snap: HOOK,
      horns: stab(H_CHORDS, 3),
      race: run(H_CHORDS),
      pound: pulse(H_CHORDS),
      bones: push(H_CHORDS, 2),
      basses: push(H_CHORDS),
      bass: push(H_CHORDS),
      drum: drum(16),
      high: high(16),
      tock: tock(16),
      snare: snare(16),
      shaker: beat(SHAKE, 16),
      kick: beat(KICK_FOUR, 16),
      crash: [...first(8), ...first(8)],
    }, 16),

    // THE BREAK: the hook alone, slow and low, plucked, its echo after it; a beat of nothing.
    K: fit('K', stopdown({
      pluck: SLOW_HOOK,
      bass: transpose(SLOW_HOOK, -12),
      drip: drips(4, [[0, 11, 'A6'], [1, 7, 'D7'], [2, 13, 'E7']]),
      tock: tock(4),
      high: [...rest(2), ...hits(HIGH), ...hits(HIGH_ANSWER)],
      drum: [...rest(3), ...hits('x.....x...x.xxxx')],
    }, 4), 4),

    // The second ending once more, everybody; bells on the hook and the plug.
    Z: fit('Z', {
      trumpets: transpose(HOOK_2, -12),
      violins: HOOK_2,
      oboe: HOOK_2,
      reed: transpose(HOOK_2, -12),
      snap: HOOK_2,
      bells: HOOK_BELLS,
      horns: stab(H2_CHORDS, 3),
      race: run(H2_CHORDS),
      pound: pulse(H2_CHORDS),
      bones: push(H2_CHORDS, 2),
      basses: push(H2_CHORDS),
      bass: push(H2_CHORDS),
      drum: drum(8),
      high: high(8),
      tock: tock(8),
      snare: snare(8),
      shaker: beat(SHAKE, 8),
      kick: beat(KICK_FOUR, 8),
      crash: first(8),
    }, 8),
  },

  order: ['intro', 'A', 'B', 'G', 'D', 'K', 'Z'],
  loopFrom: 1,
};
