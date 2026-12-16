import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, under, fills,
} from './parts/chapter7.js';

// "Scores on the Boards" (draft, 27 November 2026): the blossom contest, the festival's big event: four
// rounds on a stage (rice-cake pounding, the umbrella twirl, tea across a shaking stage, the three-legged
// race) in front of three judges with score cards. A showy, jaunty judges'-table tune: a clarinet and a
// bell tune over a stride piano and a plucked bass, a wood block ticking, the crowd clapping on two and
// four. Bright and a bit silly; nobody is in danger. Not wired into anything yet: chapter 7 is plan first.
//
// THE TUNE (sing it) opens with the chapter's PETAL CELL (parts/chapter7.js: 6 5 3 2, then 1, late), plain:
// in C, A G E D, a gap, C. Then a cheeky two-note answer (ta-da? ta-da!). Bar 7 is the cell upside down,
// the mountain's way (D E G A, a gap, B): the showy bit, a hand flung up. Saved in CONTEST_TUNE.
//
// THE CUP'S FANFARE is planted here. The Grand Prize's motif ("I'd Like to Thank Myself",
// grandPrizeTheme.js: ta-ta ta TAA, TAA, TAAA; 5 5 5 1, 3, 5) opens the song as the judges' ta-da, small, on
// a clarinet and bells, and its first four notes end the tune every time round. By the time the cup gets
// up, the player has heard its tune a dozen times without knowing whose it was.
//
// B (the judges confer): the piano stops. A bassoon says the cell on tiptoe, the wood block goes tick tock,
// a bell dings for each score; then two bars a long way from home (A flat, B flat), a drum roll, and
// A2 (the result): the tune a whole step up, in D, everybody.
//
// EACH ROUND FASTER: the song is written once, at the first round's speed. Later rounds play the same song
// with a higher `bpm` ({ ...CONTEST_THEME, bpm: 144 } and so on): 132, 144, 156, 168 is the suggestion.
//
// C major (the payoff in D). 4/4 at 132 (one step a 16th, 16 to a bar; a bar is 1.8 s). The intro plays
// once (2 bars); then it loops from A, 42 bars, about 1m16s:
//   intro  2  a drum roll, and the judges' ta-da (the cup's fanfare, small)
//   A      8  THE TUNE on a clarinet and bells; stride piano, plucked bass, the wood block
//   A1     8  a flute takes it, the clarinet a third under; the crowd claps on two and four
//   B      8  THE JUDGES CONFER: a bassoon on tiptoe, tick tock, a ding; A flat, B flat, a drum roll
//   A1     8  the tune
//   A2     8  THE RESULT: the tune in D, flutes in octaves, everybody
//   tail   2  a roll, the ta-da, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Scores on the Boards', name, section, bars, BAR);

// --- Harmony, a bar each ---
export const CONTEST_CHORDS = 'C Am C G F C G C';
const B_CHORDS = 'Am Am F G F C';          // bars 1 to 6; bar 7 is A flat and B flat, bar 8 G

// --- THE TUNE, 8 bars, one token an 8th. Bars 1 and 3 are the cell; bar 7 the cell rising; bar 8 the ta-da. ---
export const CONTEST_TUNE = `
  A5 G5 E5 D5 . C5 - . | . E5 G5 . A5 G5 . . | A5 G5 E5 D5 . C5 - . | . D5 E5 . G5 . C6 . |
  C6 - A5 C6 - A5 G5 - | E5 - G5 E5 - D5 C5 - | D5 E5 G5 A5 . B5 - . | C6 - . . G5/G5 G5 C6 . |
`;
const TUNE = tune(CONTEST_TUNE);

// --- The judges' ta-da: the cup's fanfare, small ---
const TA_DA = tune('G4/G4 G4 C5 - E5 - G5 -');

// --- THE JUDGES CONFER (B) ---
const TIPTOE = tune(`
  A3 . G3 . E3 . D3 . | . . C3 . . . . . | . . . . . . . . | . . . . . . . . |
  E4 . D4 . C4 . A3 . | . . G3 . . . . . | . . . . . . . . | . . . . . . . . |
`);
const CHEEK = tune(`
  . . . . . . . . | . . . . . . . . | E5 G5 A5 G5 E5 . . . | . . . . G5/G5 G5 C6 . |
  . . . . . . . . | . . . . . . . . | C6 - - Ab5 D6 - - Bb5 | D6 - - - - - . . |
`);
const DINGS = tune(`
  . . . . . . . . | . . . . . . G6 . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . C7 . | . . . . . . . . | . . . . . . . . |
`);
const TICK_TOCK = repeat([64, '.', '.', '.', 60, '.', '.', '.'], 12);   // two to a bar: six bars
const FAR_CHORDS = 'Ab Bb G G';            // bar 7 in half bars, then bar 8

// --- Stride: the bass on one and three (root, then the fifth below), the piano on two and four ---
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const OOM = [0, '.', '.', '.', '.', '.', '.', '.', -5, '.', '.', '.', '.', '.', '.', '.'];
const oom = (chords) => chordLine(chords, OOM, 2).map(up(36));
const PAH_LOW = ['.', '.', '.', '.', 'tenth', '.', '.', '.', '.', '.', '.', '.', 'tenth', '.', '.', '.'];
const PAH_HIGH = ['.', '.', '.', '.', 19, '.', '.', '.', '.', '.', '.', '.', 19, '.', 19, '.'];
const pahLow = (chords) => chordLine(chords, PAH_LOW, 2);
const pahHigh = (chords) => chordLine(chords, PAH_HIGH, 2);
const ONE = [0, ...Array(15).fill('.')];
const HALF_ONE = [0, ...Array(7).fill('.')];

// --- The wood block, the brushes, the crowd ---
const BLOCK = [64, '.', 64, 64, '.', '.', 60, '.', 64, '.', 64, 64, '.', 60, 64, '.'];
const BRUSH = hits('....x.......x...');
const BRUSH_TURN = hits('....x.......x.xx');
const HAT = hits('x.x.x.x.x.x.x.x.');
const CLAP = hits('....x.......x...');
const ROLL = hits('xxxxxxxxxxxxxxxx');
const brush = (bars) => fills(BRUSH, BRUSH_TURN, bars, 4);

const D = (track) => transpose(track, 2);   // the result: everything a whole step up

const verse = (chords = CONTEST_CHORDS) => ({
  bass: oom(chords),
  keys: pahLow(chords),
  keysTop: pahHigh(chords),
  block: repeat(BLOCK, 8),
  brush: brush(8),
});

export const CONTEST_THEME = {
  title: 'Scores on the Boards',
  bpm: 132,
  stepsPerBeat: 4,
  // Level with the area songs (tools/loudnessCheck.html): it plays under games, not fights.
  volume: 1.75,

  instruments: {
    clarinet: { sample: 'clarinet', volume: 0.17, attack: 0.02, release: 0.2, reverb: 0.4, pan: -0.1, humanize: { time: 0.008, volume: 0.1 } },
    clarinetLow: { sample: 'clarinet', volume: 0.09, attack: 0.03, release: 0.2, reverb: 0.4, pan: -0.25, humanize: { time: 0.008, volume: 0.1 } },
    flute: { sample: 'flute', volume: 0.15, attack: 0.02, release: 0.25, reverb: 0.45, pan: 0.15, humanize: { time: 0.008, volume: 0.1 } },
    fluteHigh: { sample: 'piccolo', volume: 0.045, attack: 0.02, release: 0.2, reverb: 0.45, pan: 0.3, humanize: { time: 0.008, volume: 0.1 } },
    bells: { sample: 'glock', volume: 0.045, ring: true, reverb: 0.5, pan: 0.3 },
    ding: { sample: 'glock', volume: 0.07, ring: true, reverb: 0.6, pan: 0.2, echo: { time: 0.23, feedback: 0.25, mix: 0.2 } },
    bassoon: { sample: 'bassoon', volume: 0.16, attack: 0.02, release: 0.12, reverb: 0.35, pan: -0.15, humanize: { time: 0.01, volume: 0.1 } },
    lead: { sample: 'violinsPizz', volume: 0.07, ring: true, reverb: 0.3, pan: 0.1, humanize: { time: 0.008, volume: 0.12 } },
    keys: { sample: 'grandPiano', volume: 0.09, release: 0.1, reverb: 0.3, pan: 0.2, humanize: { time: 0.006, volume: 0.15 } },
    keysTop: { sample: 'grandPiano', volume: 0.075, release: 0.1, reverb: 0.3, pan: 0.2, humanize: { time: 0.006, volume: 0.15 } },
    bass: { sample: 'bassPizz', volume: 0.16, ring: true, reverb: 0.25, pan: 0.05, humanize: { time: 0.006, volume: 0.12 } },
    violas: { sample: 'violas', volume: 0.05, attack: 0.5, release: 1, reverb: 0.55, pan: -0.15, muffle: 1800 },
    violins: { sample: 'violins', volume: 0.07, attack: 0.08, release: 0.5, reverb: 0.55, pan: 0.25, muffle: 3400 },
    block: { sample: 'clayDrum', volume: 0.05, ring: true, reverb: 0.3, pan: -0.3, humanize: { time: 0.006, volume: 0.3 } },
    brush: { sample: 'snareSoft', drum: 'sample', volume: 0.04, ring: true, reverb: 0.3, pan: 0.1, humanize: { time: 0.005, volume: 0.25 } },
    roll: { sample: 'snareSoft', drum: 'sample', volume: 0.028, release: 0.08, reverb: 0.35, humanize: { time: 0.004, volume: 0.35 } },
    hat: { sample: 'hatClosed', drum: 'sample', volume: 0.018, ring: true, reverb: 0.2, pan: 0.25, humanize: { time: 0.004, volume: 0.3 } },
    claps: { sample: 'claps', drum: 'sample', volume: 0.05, ring: true, reverb: 0.4, humanize: { time: 0.01, volume: 0.25 } },
    cymbal: { sample: 'crash', drum: 'sample', volume: 0.035, ring: true, reverb: 0.5, muffle: 6000 },
  },

  sections: {
    intro: fit('intro', {
      roll: [...ROLL, ...rest(1)],
      clarinet: [...rest(1), ...TA_DA],
      bells: [...rest(1), ...transpose(TA_DA, 24)],
      bass: [...rest(1), ...chordLine('C G', HALF_ONE, 2).map(up(36))],
      keys: [...rest(1), ...chordLine('C', ['tenth', ...Array(15).fill('.')], 2)],
    }, 2),

    A: fit('A', {
      clarinet: TUNE,
      bells: transpose(TUNE, 12),
      ...verse(),
    }, 8),

    A1: fit('A1', {
      flute: TUNE,
      clarinetLow: under(TUNE, 2, 'C5'),
      lead: TUNE,
      ...verse(),
      violas: sustained(CONTEST_CHORDS, BAR, 1, 3),
      hat: repeat(HAT, 8),
      claps: repeat(CLAP, 8),
    }, 8),

    B: fit('B', {
      bassoon: TIPTOE,
      clarinet: CHEEK,
      ding: DINGS,
      block: [...TICK_TOCK, ...repeat(BLOCK, 2)],
      bass: [...chordLine(B_CHORDS, ONE, 2).map(up(36)), ...chordLine(FAR_CHORDS, HALF_ONE, 2).map(up(36))],
      lead: [...pahHigh(B_CHORDS), ...rest(2)],
      violas: [...sustained(B_CHORDS, BAR, 1, 3), ...sustained(FAR_CHORDS, BAR / 2, 1, 3)],
      violins: [...rest(6), ...sustained(FAR_CHORDS, BAR / 2, 2, 4)],
      roll: [...rest(6), ...ROLL, ...ROLL.slice(0, 12), ...rest(1).slice(0, 4)],
    }, 8),

    A2: fit('A2', {
      clarinet: D(TUNE),
      flute: D(TUNE),
      fluteHigh: D(transpose(TUNE, 12)),
      bells: D(transpose(TUNE, 12)),
      lead: D(TUNE),
      clarinetLow: D(under(TUNE, 2, 'C5')),
      bass: D(oom(CONTEST_CHORDS)),
      keys: D(pahLow(CONTEST_CHORDS)),
      keysTop: D(pahHigh(CONTEST_CHORDS)),
      violas: D(sustained(CONTEST_CHORDS, BAR, 1, 3)),
      violins: D(sustained(CONTEST_CHORDS, BAR, 2, 4)),
      block: repeat(BLOCK, 8),
      brush: brush(8),
      hat: repeat(HAT, 8),
      claps: repeat(CLAP, 8),
      cymbal: ['x', ...Array(8 * BAR - 1).fill('.')],
    }, 8),

    tail: fit('tail', {
      roll: [...ROLL, ...rest(1)],
      clarinet: [...rest(1), ...TA_DA],
      bells: [...rest(1), ...transpose(TA_DA, 24)],
      bass: chordLine('D D G G', HALF_ONE, 2).map(up(36)),
      keys: [...rest(1), ...chordLine('G', ['tenth', ...Array(15).fill('.')], 2)],
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'A1', 'A2', 'tail'],
  loopFrom: 1,
};
