import {
  melody, repeat, hits, midi, sustained, rest as restBars, held, chordLine, tight, scatter, drops,
} from './parts/chapter6.js';

// "Grey Water" (draft, 24 November 2026): the song for the Ashwater, chapter 6's sixth area. The road comes
// down off the camps' high ground into a broad valley, and the river still runs: grey, slow, thick as porridge
// at the edges, but moving, and after the hush of the camps the sound of it is a shock. Ferries, a weir, a
// drowned chapel, dead willows. Slow and wide, soft (no loud cellos, no drums but a frame drum, far back): the
// river itself is under it, real water, from the room's ambience.
//
// THE CURRENT: a harp rolling in 8ths all the way through (root, fifth, octave, tenth, up to the twelfth and
// back down), the bass always moving, like water going past you that never stops.
//
// THE TUNE: the chapter's ember cell (parts/chapter6.js) in D minor, D E F A, and the sigh, B flat down to A,
// kept; a long low line on the clarinet first, then the solo violin, landing on A, the fifth, never home.
//
// B (the ferry): F major, lighter, the recorder over pizzicato, Lugg's ferry crossing; the cell turned upside
// down. C (the weir, the gorge somewhere ahead): the harp thins to the downbeat, glass drops like ash on water,
// a low swell on the violas; then G minor to A, and the tune comes back on the violas and piano together.
//
// D minor, B flat and G minor its own; F major in B. 4/4 at 74 (a bar about 3.2 s). Intro once, then a loop of
// 42 bars, about 2m15s:
//   intro  2  the harp current alone
//   A      8  THE TUNE, low on the clarinet; violas held far back
//   A1     8  the solo violin takes it, the flute answers; pizzicato
//   B      8  THE FERRY: F major, the recorder, the cell upside down
//   C      6  THE WEIR: thinned, glass drops, a low swell; G minor, then A
//   A2     8  THE TUNE on violas and piano, soft horns far back, a frame drum on the one; lands on A
//   tail   2  the harp alone, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Grey Water', name, section, bars, BAR);
const up = (steps, semitones) => steps.map((n) => (typeof n === 'number' ? n + semitones : n));

// --- Harmony, a bar each ---
const A_CHORDS = 'Dm Bb F C Dm Bb Gm A';
const B_CHORDS = 'F C Dm Bb F C Bb C';
const C_CHORDS = 'Dm Dm Bb Bb Gm A';

// --- THE TUNE ---
const TUNE = tune(`
  D4 - E4 F4 - - A4 - | Bb4 - - - A4 - - - | G4 - F4 E4 - - F4 - | D4 - - - - - . . |
  D4 - E4 F4 - - A4 - | C5 - - Bb4 - A4 - - | G4 - Bb4 A4 - - G4 - | A4 - - - - - . . |
`);
// The flute's answers between the violin's phrases.
const ANSWER = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . A5 - G5 F5 - - |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . F5 - E5 D5 - - |
`);
// --- THE FERRY (B): F major, the cell upside down (down three steps and a leap down, then up a half step) ---
const FERRY = tune(`
  C5 - Bb4 A4 - - F4 - | E4 - - F4 - - - - | A4 - G4 F4 - - D4 - | F4 - - - - - . . |
  C5 - Bb4 A4 - - F4 - | E4 - G4 C5 - - - - | D5 - C5 Bb4 - - A4 - | G4 - - - - - . . |
`);
// --- THE WEIR (C): the cell low on the violas, slow ---
const SWELL = tune(`
  D3 - - - E3 - - - | F3 - - - A3 - - - | Bb3 - - - - - - - | A3 - - - - - - - |
  G3 - - - Bb3 - - - | A3 - - - - - . . |
`);

// --- THE CURRENT: the harp rolling in 8ths ---
const ROLL = [0, '-', 7, '-', 12, '-', 'tenth', '-', 19, '-', 'tenth', '-', 12, '-', 7, '-'];
const roll = (chords) => chordLine(chords, ROLL, 2).map((n) => (typeof n === 'number' && n < 40 ? n + 12 : n));
const ONE = [0, '-', '-', '-', '-', '-', '-', '-', '.', '.', '.', '.', '.', '.', '.', '.'];
const thin = (chords) => chordLine(chords, ONE, 2).map((n) => (typeof n === 'number' && n < 40 ? n + 12 : n));
const PLUCK = ['.', '.', '.', '.', 'third', '.', '.', '.', '.', '.', '.', '.', 7, '.', '.', '.'];
const pluck = (chords) => chordLine(chords, PLUCK, 4);

// Ash settling on the water: a few high harp notes, and glass drops in the weir.
const flakes = (chords, seed, chance = 0.1) => drops(chords, BAR, chance, seed, 2).map((n) => (typeof n === 'number' ? n - 12 : n));
const pedal = (note, bars) => [...held(note, bars * BAR - 2), '.', '.'];

export const ASHWATER_THEME = {
  title: 'Grey Water',
  bpm: 74,
  stepsPerBeat: 4,
  // An area song: level with the others.
  volume: 1.45,

  instruments: {
    clarinet: { sample: 'clarinet', volume: 0.2, attack: 0.08, release: 0.7, reverb: 0.55, pan: -0.1, humanize: { time: 0.012, volume: 0.1 } },
    soloViolin: { sample: 'soloViolin', volume: 0.12, attack: 0.16, release: 0.9, reverb: 0.6, pan: 0.15, muffle: 4200, humanize: { time: 0.012, volume: 0.1 } },
    flute: { sample: 'flute', volume: 0.1, attack: 0.08, release: 0.6, reverb: 0.6, pan: 0.3, humanize: { time: 0.012, volume: 0.1 } },
    recorder: { sample: 'recorder', volume: 0.14, attack: 0.06, release: 0.5, reverb: 0.55, pan: 0.2, humanize: { time: 0.012, volume: 0.1 } },
    piano: { sample: 'grandPiano', volume: 0.24, ring: true, muffle: 3000, reverb: 0.55, pan: -0.05, humanize: { time: 0.014, volume: 0.12 } },
    harp: { sample: 'harp', volume: 0.17, ring: true, reverb: 0.5, pan: -0.2, humanize: { time: 0.01, volume: 0.12 } },
    pizz: { sample: 'violinsPizz', volume: 0.05, ring: true, reverb: 0.45, pan: 0.3, humanize: { time: 0.01, volume: 0.15 } },
    violas: { sample: 'violas', volume: 0.07, attack: 1, release: 1.6, reverb: 0.6, pan: -0.2, muffle: 1500 },
    violasTune: { sample: 'violas', volume: 0.11, attack: 0.3, release: 1.2, reverb: 0.6, pan: -0.1, muffle: 2400 },
    violins: { sample: 'violins', volume: 0.05, attack: 1.2, release: 1.8, reverb: 0.65, pan: 0.3, muffle: 2600 },
    horns: { sample: 'hornsSoft', volume: 0.05, attack: 0.9, release: 1.4, reverb: 0.65, pan: -0.25, muffle: 1300 },
    glow: { sample: 'vibesBowed', volume: 0.05, attack: 0.9, release: 1.8, reverb: 0.7, pan: 0.1, muffle: 2400 },
    flakes: { sample: 'harp', volume: 0.06, ring: true, reverb: 0.7, pan: 0.35, echo: { time: 0.6, feedback: 0.25, mix: 0.2 }, humanize: { time: 0.02, volume: 0.25 } },
    glass: { sample: 'glass', volume: 0.05, ring: true, reverb: 0.65, pan: -0.35, humanize: { time: 0.01, volume: 0.25 } },
    wind: { sample: 'cymbalSwell', volume: 0.06, release: 0.6, reverb: 0.7, pan: 0.25, muffle: 1200 },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.08, ring: true, reverb: 0.45, muffle: 1400, humanize: { time: 0.008, volume: 0.2 } },
  },

  sections: {
    intro: fit('intro', {
      harp: roll('Dm Dm'),
      wind: [...rest(1), 60, ...rest(1).slice(1)],
    }, 2),

    A: fit('A', {
      clarinet: TUNE,
      harp: roll(A_CHORDS),
      violas: [...rest(4), ...sustained('Dm Bb Gm A', BAR, 1, 3)],
      flakes: flakes(A_CHORDS, 13),
    }, 8),

    A1: fit('A1', {
      soloViolin: up(TUNE, 12),
      flute: ANSWER,
      harp: roll(A_CHORDS),
      pizz: pluck(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      flakes: flakes(A_CHORDS, 29, 0.08),
    }, 8),

    B: fit('B', {
      recorder: FERRY,
      harp: roll(B_CHORDS),
      pizz: pluck(B_CHORDS),
      piano: scatter(8, BAR, [[1, 0, 'G5'], [3, 0, 'A5'], [5, 0, 'G5'], [7, 0, 'E5']]),
      glow: sustained(B_CHORDS, BAR, 2, 4),
      violas: sustained(B_CHORDS, BAR, 1, 3),
    }, 8),

    C: fit('C', {
      violasTune: SWELL,
      harp: [...thin('Dm Dm Bb Bb'), ...roll('Gm A')],
      violins: sustained(C_CHORDS, BAR, 2, 4),
      glass: scatter(6, BAR, [[0, 6, 'A5'], [0, 12, 'D6'], [1, 4, 'F5'], [2, 8, 'Bb5'], [3, 2, 'F6'], [3, 10, 'D6'], [4, 6, 'G5']]),
      wind: scatter(6, BAR, [[0, 0, 'C4'], [2, 0, 'C4'], [4, 0, 'C4']]),
    }, 6),

    A2: fit('A2', {
      violasTune: up(TUNE, 0),
      piano: up(TUNE, 12),
      harp: roll(A_CHORDS),
      pizz: pluck(A_CHORDS),
      violins: sustained(A_CHORDS, BAR, 2, 4),
      horns: sustained(A_CHORDS, BAR, 0, 2),
      drum: [...repeat(hits('x...............'), 7), ...rest(1)],
      flakes: flakes(A_CHORDS, 41, 0.08),
    }, 8),

    tail: fit('tail', {
      harp: roll('Dm A'),
      violas: pedal('A3', 2),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
