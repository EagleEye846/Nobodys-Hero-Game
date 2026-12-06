import {
  melody, rest as restBars, held, heldNotes, sustained, midi, tight, scatter, drops,
} from './parts/chapter6.js';

// "Still Falling": a candidate for the ash wastes' area song (chapter 6's
// first area), one of three written 23 November 2026 (draft) to sit beside
// "Footprints Fill In" (ashTheme.js) so one can be picked. This is the
// SPARSE, EERIE one: almost nothing moves. Grey ash coming down like snow
// with no sound to it, burnt trunks standing, an ember now and then lifting
// out of a crack and going out. Silence is part of the song.
//
// THE CELL: the chapter's ember cell (parts/chapter6.js) in E minor, E F#
// G B, then C falling to B. A lone piano plays it high up with long gaps
// after it, as if somebody tried a few notes on an instrument left out in
// the ash. The second time the C doesn't fall: it hangs, and a glass note
// answers with the B a bar later.
//
// UNDER IT: a bowed vibraphone holds one E almost the whole way, a pedal
// that never moves while the chords change under and around it (over F
// major in B it rubs like a cold draught). Violas held far back on muted
// tremolo. A muffled low piano tolls the root once a bar, like a far bell
// in fog. High harp notes fall out of time now and then (the flakes), and
// embers are three quick rising notes on the glass recordings.
//
// B (the drift): a solo violin plays the cell slowed right down, a bar a
// note, over C, F and A minor: the F# over C and the B over F (sharp
// fourths) make it float. A low choir breathes under it.
//
// C (the memory): the music box, a glockenspiel tuned flat and drifting,
// plays the cell in E major, the old green remembered, but the sigh down
// from C natural is still there, and the A minor (borrowed) under it
// closes it off again. It never gets loud.
//
// E minor, Phrygian and Lydian colours (F over the E pedal, F# over C).
// 4/4 at 56 BPM; 16 steps to a bar, one step a 16th (a bar is about 4.3 s).
// No drums, no cellos, no brass. The intro plays once; then it loops from
// A, 28 bars, about 2m00s:
//
//   intro   2 bars  wind, the vibraphone's E starts, the violas under it
//   A       8 bars  the cell on a lone piano, high; the second time the C
//                   hangs and the glass answers
//   B       8 bars  THE DRIFT: the cell slowed on a solo violin; the choir
//   C       8 bars  THE MEMORY: the music box plays it in E major, flat
//                   and drifting; A minor closes it off
//   tail    4 bars  wind, the toll, one ember; round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Still Falling', name, section, bars, BAR);

// --- Harmony, a bar each ---
const A_CHORDS = 'Em Em C C Am Am B B';
const B_CHORDS = 'C C F F Am Am B B';
const C_CHORDS = 'E E A Am E A B B';

// --- THE CELL on the lone piano; the second time the C hangs ---
const CELL = tune(`
  . . E5 F#5 G5 - B5 - | - - - - - - . . | C6 - - - B5 - - - | - - - - - - . . |
  . . . . E5 F#5 G5 B5 | - - - - C6 - - - | - - - - - - - - | . . . . . . . . |
`);
// The glass answers the hanging C with the B, late.
const ANSWER = scatter(8, BAR, [[6, 8, 'B5'], [7, 4, 'G5'], [7, 12, 'E5']]);

// --- THE DRIFT: the cell slowed to a bar a note ---
const DRIFT = tune(`
  E5 - - - - - - - | F#5 - - - G5 - - - | B5 - - - - - - - | C6 - - - - - - - |
  B5 - - - - - - - | - - - - . . . . | . . . . . . . . | . . . . . . . . |
`);
const DRIFT_PIANO = scatter(8, BAR, [[5, 8, 'E6'], [6, 0, 'F#6'], [6, 4, 'G6'], [6, 10, 'B6'], [7, 6, 'C7']]);

// --- THE MEMORY: the music box, in E major, the C natural still in it ---
const MEMORY = tune(`
  E6 - F#6 - G#6 - B6 - | - - - - - - . . | C7 - - - B6 - - - | - - - - . . . . |
  E6 - F#6 - G#6 - B6 - | - - - - C#7 - B6 - | A6 - - - G#6 - - - | F#6 - - - - - . . |
`);

// The low toll: the root once a bar, muffled.
const toll = (roots) => roots.split(/\s+/).filter(Boolean).flatMap((n) => [midi(n), ...Array(BAR - 4).fill('-'), '.', '.', '.']);
// The ash falling: high harp notes out of time (seeded).
const flakes = (chords, seed, chance = 0.12) => drops(chords, BAR, chance, seed, 2).map((n) => (typeof n === 'number' ? n - 12 : n));
// Embers: three quick notes rising on the glass.
const embers = (bars, at) => {
  const out = rest(bars);
  for (const [bar, step, notes = 'E5 G5 B5'] of at) notes.split(' ').forEach((name, i) => { out[bar * BAR + step + i] = midi(name); });
  return out;
};
// Wind: one gust every `every` bars.
const gusts = (bars, every, first = 0) => {
  const out = rest(bars);
  for (let b = first; b < bars; b += every) out[b * BAR] = 60;
  return out;
};
// A note held for `bars` bars, with a breath at the end.
const pedal = (note, bars) => [...held(note, bars * BAR - 2), '.', '.'];

export const ASH_EERIE_THEME = {
  title: 'Still Falling',
  bpm: 56,
  stepsPerBeat: 4,
  // An area song: level with the others (about -27 on tools/loudnessCheck.html).
  volume: 2.4,

  instruments: {
    // The lone piano, high, with a long tail.
    piano: { sample: 'grandPiano', volume: 0.32, ring: true, reverb: 0.7, pan: -0.1, echo: { time: 0.8, feedback: 0.3, mix: 0.22 }, humanize: { time: 0.02, volume: 0.12 } },
    // The low toll, muffled almost to a thud.
    toll: { sample: 'grandPiano', volume: 0.16, ring: true, muffle: 700, reverb: 0.7, pan: 0.05 },
    // The pedal E and the far strings.
    pedal: { sample: 'vibesBowed', volume: 0.07, attack: 1.6, release: 2.5, reverb: 0.75, pan: 0.15, muffle: 2600 },
    tremLow: { sample: 'violasTrem', volume: 0.05, attack: 2.2, release: 2.5, reverb: 0.7, pan: -0.3, muffle: 1100 },
    violas: { sample: 'violas', volume: 0.06, attack: 1.6, release: 2.2, reverb: 0.7, pan: 0.3, muffle: 1300 },
    soloViolin: { sample: 'soloViolin', volume: 0.11, attack: 0.5, release: 1.6, reverb: 0.75, pan: 0.2, muffle: 3600, humanize: { time: 0.015, volume: 0.08 } },
    choir: { sample: 'choir', volume: 0.07, attack: 2, release: 2.5, reverb: 0.8, pan: -0.15, muffle: 1500 },
    // The music box: a glockenspiel tuned flat, drifting.
    musicBox: { sample: 'glock', volume: 0.07, ring: true, detune: -32, drift: 14, reverb: 0.7, pan: 0.25, echo: { time: 0.62, feedback: 0.3, mix: 0.25 }, humanize: { time: 0.025, volume: 0.15 } },
    // The ash and the embers.
    flakes: { sample: 'harp', volume: 0.07, ring: true, reverb: 0.75, pan: 0.35, echo: { time: 0.9, feedback: 0.3, mix: 0.25 }, humanize: { time: 0.03, volume: 0.25 } },
    glass: { sample: 'glass', volume: 0.06, ring: true, reverb: 0.7, pan: -0.35, echo: { time: 0.7, feedback: 0.25, mix: 0.2 }, humanize: { time: 0.01, volume: 0.2 } },
    wind: { sample: 'cymbalSwell', volume: 0.09, release: 0.8, reverb: 0.75, pan: 0.25, muffle: 1100 },
    smoulder: { sample: 'timpaniRoll', volume: 0.1, attack: 1.2, release: 1.6, reverb: 0.65, pan: -0.2, muffle: 380 },
  },

  sections: {
    intro: fit('intro', {
      wind: gusts(2, 2),
      pedal: [...rest(1), ...pedal('E4', 1)],
      tremLow: pedal('B3', 2),
      glass: embers(2, [[1, 10]]),
    }, 2),

    // The cell on the lone piano; the second time the C hangs.
    A: fit('A', {
      piano: CELL,
      glass: ANSWER,
      toll: toll('E2 E2 C2 C2 A1 A1 B1 B1'),
      pedal: pedal('E4', 8),
      tremLow: [...pedal('B3', 4), ...pedal('A3', 2), ...pedal('B3', 2)],
      flakes: flakes(A_CHORDS, 7),
      wind: gusts(8, 4, 2),
      smoulder: [...rest(4), ...pedal('E2', 2), ...rest(2)],
    }, 8),

    // THE DRIFT: the cell slowed on the solo violin, the choir under it.
    B: fit('B', {
      soloViolin: DRIFT,
      piano: DRIFT_PIANO,
      choir: [...rest(1), ...heldNotes('E3 C3 C3 C3 C3 B2 B2', BAR)],
      violas: sustained(B_CHORDS, BAR, 1, 3),
      toll: toll('C2 C2 F1 F1 A1 A1 B1 B1'),
      pedal: pedal('E4', 8),
      flakes: flakes(B_CHORDS, 19, 0.1),
      glass: embers(8, [[2, 6], [5, 12, 'F#5 A5 B5']]),
      wind: gusts(8, 4),
    }, 8),

    // THE MEMORY: the music box in E major, flat and drifting.
    C: fit('C', {
      musicBox: MEMORY,
      violas: sustained(C_CHORDS, BAR, 1, 3),
      tremLow: [...pedal('B3', 2), ...pedal('A3', 2), ...pedal('B3', 2), ...pedal('A3', 1), ...pedal('B3', 1)],
      choir: [...rest(2), ...heldNotes('C#4 C4 B3 B3 D#4 D#4', BAR)],
      toll: toll('E2 E2 A1 A1 E2 A1 B1 B1'),
      flakes: flakes(C_CHORDS, 31, 0.14),
      smoulder: [...rest(6), ...pedal('B2', 2)],
      wind: gusts(8, 8, 4),
    }, 8),

    // Wind, the toll, one ember; round to A.
    tail: fit('tail', {
      wind: gusts(4, 2),
      toll: [...toll('E2'), ...rest(3)],
      pedal: pedal('E4', 4),
      tremLow: pedal('B3', 4),
      glass: embers(4, [[2, 6]]),
      flakes: flakes('Em Em Em Em', 43, 0.08),
    }, 4),
  },

  order: ['intro', 'A', 'B', 'C', 'tail'],
  loopFrom: 1,
};
