import {
  melody, repeat, hits, midi, sustained, rest as restBars, held, heldNotes, chordLine, tight, scatter, drops,
} from './parts/chapter6.js';

// "Green Under the Grey": a candidate for the ash wastes' area song
// (chapter 6's first area), one of three written 23 November 2026 (draft)
// to sit beside "Footprints Fill In" (ashTheme.js) so one can be picked.
// This is the WARMER, HOPEFUL one. The same grey plain, the same ash coming
// down soft as snow, but it is heard from the other side: under the ash the
// old green is still there, and it keeps poking through. Quiet and kind,
// like walking through snow at dusk with somebody you trust.
//
// THE TUNE: the chapter's ember cell in D MAJOR, D E F# A, and then the
// sigh from B flat down to A, kept (Kondo's trick: a major key with its
// sixth lowered). The first phrase sits on a G minor chord there, the
// burnt bit. The second phrase goes the same way but rises to B NATURAL
// over G major instead: the green coming back. It lands on A, the fifth,
// never home (the chapter's rule). A soft piano plays it first, then a
// recorder with a solo violin under it, then an ocarina and the violin in
// thirds for the payoff.
//
// UNDER IT: a harp rocking in 6/8 (root, fifth, tenth, fifth, octave,
// fifth), soft pizzicato violins on the off beats from A1, violas held
// back, soft horns far away in the payoff only. Ash falls as high harp
// notes now and then; embers rise on the glass, fewer than in the others.
//
// B (the old orchard): G major with a sharp fourth (C#) in the tune, the
// Lydian lift, on the solo violin; the recorder answers with Ves's motif
// (A A, up to F#, G E F#, low on the recorder) because she is walking with you.
//
// C (a gust): the ash blows up again for a moment. B minor and F# minor,
// the cell in B minor on a low clarinet, the harp thinned to the downbeat;
// then G to G minor (the B flat again) and A, and the warm tune comes back.
//
// D major with B flat and G minor (borrowed from D minor); G Lydian in B.
// 6/8 at a dotted quarter of 60 (90 quarter notes a minute): 12 steps to a
// bar, one step a 16th (a bar is 2 s). No drums but a frame drum, softly,
// on the one in the payoff. The intro plays once; then it loops from A, 50
// bars, about 1m40s:
//
//   intro   2 bars  the harp rocking alone, wind
//   A       8 bars  THE TUNE on a soft piano
//   A1      8 bars  the recorder takes it, a solo violin under it; the
//                   pizzicato starts
//   B       8 bars  THE OLD ORCHARD: G Lydian on the solo violin; the
//                   recorder answers with Ves's motif
//   B2      8 bars  the orchard again, fuller: piano and violin together,
//                   violins far back
//   C       8 bars  A GUST: B minor, the cell on a low clarinet, thinned
//                   out; G minor, then A, and back
//   A2      8 bars  THE PAYOFF: ocarina and violin in thirds, horns far
//                   back, a frame drum on the one; lands on A over D
//   tail    2 bars  the harp alone, round to A

const BAR = 12;
const tune = (text) => melody(text, 2);   // each token an 8th: 6 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Green Under the Grey', name, section, bars, BAR);
const up = (steps, semitones) => steps.map((n) => (typeof n === 'number' ? n + semitones : n));

// --- Harmony, a bar each ---
const A_CHORDS = 'D Gm Em A D G Em D';
const B_CHORDS = 'G A F#m Bm G A D D';
const B2_CHORDS = 'G A F#m Bm G A Bm A';
const C_CHORDS = 'Bm F#m Bm F#m G Gm A A';

// --- THE TUNE (sing it): B flat the first time, B natural the second ---
const TUNE = tune(`
  D5 - E5 F#5 - A5 | Bb5 - - A5 - - | G5 - F#5 E5 - D5 | E5 - - - - . |
  D5 - E5 F#5 - A5 | B5 - - A5 - F#5 | G5 - B5 A5 - F#5 | A5 - - - - . |
`);
// The solo violin under the recorder: long notes, a sixth or third below.
const UNDER = tune(`
  F#4 - - A4 - - | D5 - - - - - | B4 - - G4 - - | C#5 - - - - . |
  F#4 - - A4 - - | D5 - - - - - | B4 - - C#5 - - | D5 - - - - . |
`);
// The violin a third under the ocarina, for the payoff.
const THIRDS = tune(`
  B4 - C#5 D5 - F#5 | G5 - - F#5 - - | E5 - D5 C#5 - B4 | C#5 - - - - . |
  B4 - C#5 D5 - F#5 | G5 - - F#5 - D5 | E5 - G5 F#5 - D5 | F#5 - - - - . |
`);

// --- THE OLD ORCHARD (B): G Lydian; Ves's motif answers ---
const ORCHARD = tune(`
  B5 - - A5 - G5 | A5 - - E5 - - | F#5 - - C#5 - D5 | B4 - - - - . |
  B5 - - C#6 - D6 | E6 - - D6 - C#6 | D6 - - - - - | - - - - - . |
`);
const VES = tune(`
  . . . . . . | . . . . . . | . . . . . . | A4 - A4 - F#5 - | - - G5 - E5 - | F#5 - - - - . | . . . . . . | . . . . . . |
`);
const ORCHARD_LOW = tune(`
  B5 - - A5 - G5 | A5 - - E5 - - | F#5 - - C#5 - D5 | B4 - - - - . |
  B5 - - C#6 - D6 | E6 - - D6 - C#6 | D6 - - B5 - - | C#6 - - - - . |
`);

// --- A GUST (C): the cell in B minor on a low clarinet ---
const GUST = tune(`
  B3 - C#4 D4 - F#4 | G4 - - F#4 - - | . . . . . . | . . . . . . |
  B3 - C#4 D4 - F#4 | G4 - - F#4 - - | D4 - - Bb3 - - | C#4 - - - - . |
`);

// --- Over the payoff: violins, high and long ---
const DESCANT = tune(`
  F#5 - - - - - | G5 - - - - - | G5 - - - - - | E5 - - - - . |
  F#5 - - - - - | D5 - - - - - | E5 - - - - - | F#5 - - - - . |
`);

// --- THE HARP: rocking in 6/8 (root, fifth, tenth, fifth, octave, fifth) ---
const ROCK = [0, '-', 7, '-', 'tenth', '-', 7, '-', 12, '-', 7, '-'];
// (Nothing under E flat 2: the harp's lowest strings go "boing".)
const rock = (chords) => chordLine(chords, ROCK, 2).map((n) => (typeof n === 'number' && n < 39 ? n + 12 : n));
const ONE = [0, '-', '-', '-', '-', '-', '-', '-', '.', '.', '.', '.'];
const thin = (chords) => chordLine(chords, ONE, 2).map((n) => (typeof n === 'number' && n < 39 ? n + 12 : n));
// Pizzicato on the off beats: the third and the fifth.
const PLUCK = ['.', '.', '.', '.', 'third', '.', '.', '.', '.', '.', 7, '.'];
const pluck = (chords) => chordLine(chords, PLUCK, 4);

// The ash falling (seeded), and embers rising on the glass.
const flakes = (chords, seed, chance = 0.14) => drops(chords, BAR, chance, seed, 2).map((n) => (typeof n === 'number' ? n - 12 : n));
const embers = (bars, at) => {
  const out = rest(bars);
  for (const [bar, step, notes = 'F#5 A5 D6'] of at) notes.split(' ').forEach((name, i) => { out[bar * BAR + step + i] = midi(name); });
  return out;
};
const gusts = (bars, every, first = 0) => {
  const out = rest(bars);
  for (let b = first; b < bars; b += every) out[b * BAR] = 60;
  return out;
};
const pedal = (note, bars) => [...held(note, bars * BAR - 2), '.', '.'];

export const ASH_WARM_THEME = {
  title: 'Green Under the Grey',
  bpm: 90,
  stepsPerBeat: 4,
  // An area song: level with the others (about -27 on tools/loudnessCheck.html).
  volume: 1.45,

  instruments: {
    // A soft piano, the hammers muffled a little.
    piano: { sample: 'grandPiano', volume: 0.3, ring: true, muffle: 3200, reverb: 0.55, pan: -0.05, humanize: { time: 0.014, volume: 0.12 } },
    recorder: { sample: 'recorder', volume: 0.15, attack: 0.06, release: 0.5, reverb: 0.55, pan: 0.2, humanize: { time: 0.012, volume: 0.1 } },
    ocarina: { sample: 'ocarina', volume: 0.14, attack: 0.07, release: 0.6, reverb: 0.6, pan: 0.2, humanize: { time: 0.012, volume: 0.1 } },
    soloViolin: { sample: 'soloViolin', volume: 0.12, attack: 0.16, release: 0.9, reverb: 0.6, pan: -0.15, muffle: 4200, humanize: { time: 0.012, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.18, attack: 0.08, release: 0.6, reverb: 0.55, pan: -0.1, humanize: { time: 0.012, volume: 0.1 } },
    // The harp rocking, and the pizzicato.
    harp: { sample: 'harp', volume: 0.17, ring: true, reverb: 0.45, pan: -0.2, humanize: { time: 0.01, volume: 0.12 } },
    pizz: { sample: 'violinsPizz', volume: 0.06, ring: true, reverb: 0.45, pan: 0.3, humanize: { time: 0.01, volume: 0.15 } },
    // Soft strings and horns, far back.
    violas: { sample: 'violas', volume: 0.07, attack: 1, release: 1.6, reverb: 0.6, pan: -0.2, muffle: 1500 },
    violins: { sample: 'violins', volume: 0.06, attack: 1.2, release: 1.8, reverb: 0.65, pan: 0.3, muffle: 2800 },
    horns: { sample: 'hornsSoft', volume: 0.06, attack: 0.9, release: 1.4, reverb: 0.65, pan: -0.25, muffle: 1400 },
    // A warm glow under the payoff.
    glow: { sample: 'vibesBowed', volume: 0.05, attack: 0.9, release: 1.8, reverb: 0.7, pan: 0.1, muffle: 2400 },
    // The ash, the embers, the wind.
    flakes: { sample: 'harp', volume: 0.07, ring: true, reverb: 0.7, pan: 0.35, echo: { time: 0.67, feedback: 0.25, mix: 0.2 }, humanize: { time: 0.02, volume: 0.25 } },
    glass: { sample: 'glass', volume: 0.05, ring: true, reverb: 0.6, pan: -0.35, humanize: { time: 0.01, volume: 0.25 } },
    glock: { sample: 'glock', volume: 0.05, ring: true, detune: -10, reverb: 0.6, pan: 0.25, echo: { time: 0.5, feedback: 0.2, mix: 0.18 } },
    wind: { sample: 'cymbalSwell', volume: 0.08, release: 0.6, reverb: 0.7, pan: 0.25, muffle: 1300 },
    roll: { sample: 'timpaniRoll', volume: 0.09, attack: 1, release: 1.4, reverb: 0.6, pan: -0.2, muffle: 450 },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.09, ring: true, reverb: 0.45, muffle: 1500, humanize: { time: 0.008, volume: 0.2 } },
  },

  sections: {
    intro: fit('intro', {
      harp: rock('D D'),
      wind: gusts(2, 2),
    }, 2),

    // THE TUNE on the soft piano.
    A: fit('A', {
      piano: TUNE,
      harp: rock(A_CHORDS),
      violas: [...rest(4), ...sustained('D G Em D', BAR, 1, 3)],
      flakes: flakes(A_CHORDS, 17),
      glass: embers(8, [[3, 6]]),
      wind: gusts(8, 8, 4),
    }, 8),

    // The recorder takes it, the solo violin under it; the pizzicato starts.
    A1: fit('A1', {
      recorder: TUNE,
      soloViolin: UNDER,
      piano: scatter(8, BAR, [[3, 6, 'E6'], [3, 8, 'A6'], [7, 6, 'D6'], [7, 8, 'A6']]),
      harp: rock(A_CHORDS),
      pizz: pluck(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      flakes: flakes(A_CHORDS, 23, 0.1),
    }, 8),

    // THE OLD ORCHARD: G Lydian on the violin; the recorder with Ves's motif.
    B: fit('B', {
      soloViolin: ORCHARD,
      recorder: VES,
      harp: rock(B_CHORDS),
      pizz: pluck(B_CHORDS),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      glow: sustained(B_CHORDS, BAR, 2, 4),
      flakes: flakes(B_CHORDS, 37, 0.1),
      glass: embers(8, [[7, 4, 'A5 D6 A5']]),
    }, 8),

    // The orchard again, fuller: piano with the violin, violins far back.
    B2: fit('B2', {
      soloViolin: ORCHARD_LOW,
      piano: up(ORCHARD_LOW, -12),
      harp: rock(B2_CHORDS),
      pizz: pluck(B2_CHORDS),
      violas: sustained(B2_CHORDS, BAR, 1, 3),
      violins: sustained(B2_CHORDS, BAR, 2, 4),
      glock: scatter(8, BAR, [[1, 0, 'E7'], [3, 0, 'D7'], [5, 0, 'C#7'], [7, 0, 'A6']]),
      flakes: flakes(B2_CHORDS, 43, 0.1),
    }, 8),

    // A GUST: B minor, thinned out; G minor, then A, and back.
    C: fit('C', {
      clarinet: GUST,
      harp: [...thin('Bm F#m Bm F#m'), ...rock('G Gm A A')],
      violas: sustained(C_CHORDS, BAR, 0, 3),
      roll: [...rest(6), ...pedal('A2', 2)],
      wind: gusts(8, 2),
      flakes: flakes(C_CHORDS, 59, 0.25),
      glass: embers(8, [[1, 6, 'D5 F#5 B5'], [3, 2, 'C#5 F#5 A5'], [5, 6, 'D5 G5 Bb5']]),
    }, 8),

    // THE PAYOFF: ocarina and violin in thirds; horns far back; lands on A.
    A2: fit('A2', {
      ocarina: up(TUNE, 0),
      soloViolin: THIRDS,
      piano: up(TUNE, -12),
      violins: DESCANT,
      harp: rock(A_CHORDS),
      pizz: pluck(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      horns: sustained(A_CHORDS, BAR, 0, 2),
      glow: sustained(A_CHORDS, BAR, 2, 4),
      drum: [...repeat(hits('x...........'), 7), ...rest(1)],
      flakes: flakes(A_CHORDS, 71, 0.1),
      glass: embers(8, [[7, 4]]),
    }, 8),

    // The harp alone, round to A.
    tail: fit('tail', {
      harp: rock('D A'),
      wind: gusts(2, 2),
      violas: pedal('A3', 2),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'B2', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
