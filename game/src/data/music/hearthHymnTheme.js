import {
  melody, repeat, hits, sustained, chordLine, transpose, rest as restBars, held, tight, scatter,
} from './parts/chapter6.js';

// "What We Kept": a candidate for Hearth's town song (draft), one of three
// written 23 November 2026 to sit beside "Sweep the Step" (hearthTheme.js) so
// one can be picked. This is the HYMN: the tune the town sings in the
// morning while it sweeps, slow and plain, the kind everybody knows the
// words to and nobody remembers learning. Warm, a little sad, proud in a
// quiet way. No band: a harp, a reed organ (a pump organ in the old hall,
// made of soft reeds), a piano, a solo violin, and in the payoff the whole
// town humming (the choir, on "ah").
//
// THE HOOK: a plain hymn line that climbs from the fifth (D G A, B), the
// sort you can sing on the first hearing. The second time it climbs the
// same way but into the chapter's ember cell (G A Bb, the B gone flat over
// an E flat chord, the borrowed flat sixth: the ash, the thing they lost),
// then F (the flat seventh) and up to B natural over G. That is the
// "bVI, bVII, I" lift, the green coming back, and it lands at home.
//
// B (the second verse): E minor on the oboe, the violin under it, ending on
// B major so the hymn has to come round again.
// C (the quiet bit): the piano alone plays the ember cell low in E minor
// (E F# G B, C B), the town humming long chords under it, a gust going by;
// then it climbs to D and waits.
// A3 (the payoff): the violin and the flute on the tune, the town humming
// it an octave down, soft violins and horns far back, a timpani roll on the
// E flat, a frame drum on the one. Home on G.
//
// G major, with E flat and F borrowed from G minor. 4/4 at 72 (one step a
// 16th, 16 to a bar; a bar is 3.3 seconds). The intro plays once (2 bars);
// then it loops from A, 42 bars, about 2m20s:
//
//   intro   2 bars  the harp alone
//   A       8 bars  THE HYMN on the piano, the harp; the organ joins
//   A2      8 bars  the solo violin takes it, the organ and the harp under
//   B       8 bars  THE SECOND VERSE: E minor on the oboe, the violin under
//   C       8 bars  THE QUIET BIT: the cell on the piano, the town humming
//   A3      8 bars  THE PAYOFF: violin and flute, the town humming the tune
//   tail    2 bars  the harp, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('What We Kept', name, section, bars, BAR);
const up = (steps, semitones) => transpose(steps, semitones);

// --- Harmony, a bar each ---
const A_CHORDS = 'G Em C D G Eb F G';
const B_CHORDS = 'Em C G D Em C Am B';
const C_CHORDS = 'Em Em C C Am Am D D';

// --- THE HYMN (sing it) ---
const HYMN = tune(`
  D5 - - - G5 - A5 - | B5 - - - - - A5 G5 | E5 - - - G5 - C6 - | A5 - - - F#5 - - - |
  D5 - - - G5 - A5 - | Bb5 - - - G5 - Eb5 - | F5 - A5 - C6 - Bb5 A5 | B5 - - - - - . . |
`);
// The alto under the violin (A2): mostly thirds and sixths under the tune.
const ALTO = tune(`
  B4 - - - B4 - C5 - | G5 - - - - - E5 E5 | C5 - - - E5 - E5 - | F#5 - - - D5 - - - |
  B4 - - - D5 - F5 - | G5 - - - Eb5 - Bb4 - | C5 - F5 - A5 - F5 - | G5 - - - - - . . |
`);

// --- THE SECOND VERSE (B): E minor, home to B major ---
const VERSE = tune(`
  G5 - - - F#5 - E5 - | E5 - - - G5 - - - | D5 - - - B4 - D5 - | F#5 - - - - - . . |
  G5 - - - A5 - B5 - | C6 - - - B5 - A5 - | E5 - - - A5 - G5 - | F#5 - - - D#5 - - - |
`);
// The violin under it: long notes.
const VERSE_UNDER = tune(`
  B4 - - - - - - - | C5 - - - - - - - | B4 - - - - - - - | A4 - - - - - . . |
  B4 - - - - - - - | E5 - - - - - - - | C5 - - - - - - - | B4 - - - - - - . |
`);

// --- THE QUIET BIT (C): the ember cell low in E minor on the piano ---
const CELL = tune(`
  E4 - F#4 - G4 - B4 - | C5 - - - B4 - - - | . . . . . . . . | . . . . . . . . |
  A4 - B4 - C5 - E5 - | F5 - - - E5 - - - | . . . . . . . . | D5 - C5 - A4 - F#4 - |
`);

// --- The harp, the organ, the town ---
// The harp in 8ths: root, fifth, tenth, octave, then back down.
const ROLL = [0, '-', 7, '-', 'tenth', '-', 12, '-', 19, '-', 12, '-', 'tenth', '-', 7, '-'];
const roll = (chords) => chordLine(chords, ROLL, 2).map((n) => (typeof n === 'number' && n < 40 ? n + 12 : n));
// Just a chord on the one (the quiet bit).
const ONE = [0, '-', 7, '-', 'tenth', '-', '-', '-', '-', '-', '-', '-', '.', '.', '.', '.'];
const spare = (chords) => chordLine(chords, ONE, 3);
// The reed organ: the chord held, three voices.
const organ = (chords) => ({
  organLow: sustained(chords, BAR, 0, 3),
  organMid: sustained(chords, BAR, 1, 4),
  organTop: sustained(chords, BAR, 2, 4),
});
const gusts = (bars, at) => {
  const out = rest(bars);
  for (const b of at) out[b * BAR] = 60;
  return out;
};
const pedal = (note, bars) => [...held(note, bars * BAR - 2), '.', '.'];

export const HEARTH_HYMN_THEME = {
  title: 'What We Kept',
  bpm: 72,
  stepsPerBeat: 4,
  // An area song: level with "Sweep the Step" (tools/loudnessCheck.html).
  volume: 1.33,

  instruments: {
    // The tune.
    piano: { sample: 'grandPiano', volume: 0.3, ring: true, muffle: 3200, reverb: 0.5, pan: -0.05, humanize: { time: 0.016, volume: 0.12 } },
    fiddle: { sample: 'soloViolin', volume: 0.18, attack: 0.12, release: 0.8, reverb: 0.55, pan: 0.1, humanize: { time: 0.012, volume: 0.1 } },
    oboe: { sample: 'oboe', volume: 0.15, attack: 0.08, release: 0.6, reverb: 0.5, pan: 0.2, humanize: { time: 0.012, volume: 0.1 } },
    flute: { sample: 'flute', volume: 0.12, attack: 0.08, release: 0.6, reverb: 0.55, pan: 0.25, humanize: { time: 0.012, volume: 0.1 } },
    // The alto line (piano, under the violin).
    alto: { sample: 'grandPiano', volume: 0.16, ring: true, muffle: 2600, reverb: 0.5, pan: -0.2, humanize: { time: 0.016, volume: 0.12 } },
    // The reed organ: soft reeds, slow to speak.
    organLow: { sample: 'bassoon', volume: 0.09, attack: 0.35, release: 0.8, reverb: 0.5, pan: -0.15, muffle: 1600 },
    organMid: { sample: 'clarinet', volume: 0.07, attack: 0.35, release: 0.8, reverb: 0.5, pan: -0.25, muffle: 2200 },
    organTop: { sample: 'oboe', volume: 0.045, attack: 0.4, release: 0.8, reverb: 0.5, pan: 0.1, muffle: 2200 },
    // The harp.
    harp: { sample: 'harp', volume: 0.15, ring: true, reverb: 0.45, pan: -0.25, humanize: { time: 0.01, volume: 0.12 } },
    // The town humming (kept low: the choir sits under about B5).
    town: { sample: 'choir', volume: 0.1, attack: 0.25, release: 0.9, reverb: 0.6, pan: 0, muffle: 3000 },
    townPad: { sample: 'choir', volume: 0.06, attack: 0.9, release: 1.5, reverb: 0.65, pan: -0.1, muffle: 2400 },
    // Soft strings and horns, far back (payoff only).
    violins: { sample: 'violins', volume: 0.05, attack: 1.1, release: 1.6, reverb: 0.6, pan: 0.3, muffle: 2600 },
    horns: { sample: 'hornsSoft', volume: 0.05, attack: 0.9, release: 1.4, reverb: 0.65, pan: -0.25, muffle: 1400 },
    roll: { sample: 'timpaniRoll', volume: 0.07, attack: 1, release: 1.2, reverb: 0.6, pan: -0.2, muffle: 450 },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.08, ring: true, reverb: 0.45, muffle: 1500, humanize: { time: 0.008, volume: 0.2 } },
    // The ash outside.
    wind: { sample: 'cymbalSwell', volume: 0.06, release: 0.6, reverb: 0.6, pan: 0.3, muffle: 1200 },
    embers: { sample: 'glass', volume: 0.04, ring: true, reverb: 0.6, pan: -0.35, humanize: { time: 0.01, volume: 0.25 } },
    glock: { sample: 'glock', volume: 0.045, ring: true, reverb: 0.6, pan: 0.25, echo: { time: 0.42, feedback: 0.2, mix: 0.16 } },
  },

  sections: {
    // The harp alone.
    intro: fit('intro', {
      harp: roll('G D'),
    }, 2),

    // THE HYMN on the piano; the organ joins halfway.
    A: fit('A', {
      piano: HYMN,
      harp: roll(A_CHORDS),
      ...Object.fromEntries(Object.entries(organ('G Eb F G')).map(([k, v]) => [k, [...rest(4), ...v]])),
    }, 8),

    // The solo violin takes it, the alto under it, the organ, the harp.
    A2: fit('A2', {
      fiddle: HYMN,
      alto: ALTO,
      harp: roll(A_CHORDS),
      ...organ(A_CHORDS),
      embers: scatter(8, BAR, [[5, 8, 'G5'], [5, 9, 'Bb5'], [5, 10, 'Eb6']]),
    }, 8),

    // THE SECOND VERSE: E minor on the oboe, the violin under it.
    B: fit('B', {
      oboe: VERSE,
      fiddle: VERSE_UNDER,
      harp: roll(B_CHORDS),
      ...organ(B_CHORDS),
    }, 8),

    // THE QUIET BIT: the cell on the piano, the town humming, a gust.
    C: fit('C', {
      piano: CELL,
      harp: spare(C_CHORDS),
      townPad: sustained(C_CHORDS, BAR, 1, 4),
      roll: [...rest(6), ...pedal('D2', 2)],
      wind: gusts(8, [0, 4]),
      embers: scatter(8, BAR, [[2, 4, 'E5'], [2, 5, 'G5'], [2, 6, 'B5'], [6, 4, 'D5'], [6, 5, 'F#5'], [6, 6, 'A5']]),
    }, 8),

    // THE PAYOFF: violin and flute on the tune, the town humming it an
    // octave down, everyone; home on G.
    A3: fit('A3', {
      fiddle: HYMN,
      flute: HYMN,
      town: up(HYMN, -12),
      alto: ALTO,
      harp: roll(A_CHORDS),
      ...organ(A_CHORDS),
      townPad: sustained(A_CHORDS, BAR, 2, 3),
      violins: sustained(A_CHORDS, BAR, 1, 4),
      horns: sustained(A_CHORDS, BAR, 0, 3),
      roll: [...rest(5), ...held('Eb2', BAR - 2), '.', '.', ...rest(2)],
      drum: [...repeat(hits('x.......x.......'), 7), ...hits('x...............')],
      glock: scatter(8, BAR, [[7, 0, 'B6'], [7, 2, 'D7'], [7, 4, 'G7']]),
    }, 8),

    // The harp, round to the hymn.
    tail: fit('tail', {
      harp: roll('G D'),
      organLow: pedal('D3', 2),
    }, 2),
  },

  order: ['intro', 'A', 'A2', 'B', 'C', 'A3', 'tail'],
  loopFrom: 1,
};
