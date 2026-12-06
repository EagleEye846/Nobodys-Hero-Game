import {
  melody, repeat, hits, midi, sustained, rest as restBars, held, heldNotes, tight, scatter, drops,
} from './parts/chapter6.js';

// "Cinders on the Wind": a candidate for the ash wastes' area song (chapter
// 6's first area), one of three written 23 November 2026 (draft) to sit
// beside "Footprints Fill In" (ashTheme.js) so one can be picked. This is
// the one with THE HOOK: a walking song you hum after one listen. Still soft
// (no cellos, no brass on top, no drum kit), but it moves: three of them
// crossing a grey plain, ash to the ankles, burnt trees going past, and the
// tune keeping their feet going.
//
// THE OSTINATO (City of Tears' trick): a harp plays one fixed figure in
// 8ths the whole song, B F# C# F# D F# C# F#, a stack of fifths that never
// changes, and the bass moves under it so the same notes keep meaning new
// things (over G the C# is a bright sharp fourth; over F# the B and D lean
// on it). It is the ash falling: always the same, never quite the same.
//
// THE HOOK (sing it): the chapter's ember cell in B minor, B C# D F#, then
// G falling to F#, re-barred into a pushed 4/4 so the F# lands just before
// the beat. The answer reaches up to A G F# the third bar; the second
// phrase climbs D E F# A and lands on F#, the fifth, never home (the
// chapter's rule). Piano with a glockenspiel over it first; the flute in A1
// with a clarinet in thirds under it; violins, flute and piano in octaves in
// the payoff.
//
// B (the old road): D major, a long tune on an oboe in half notes, the
// first warm stretch; an ocarina far off answers with Ves's motif (A A, up
// to F#, G E F#), because she is walking beside you.
//
// C (the drift): the band drops away. Ash blows across the road (the wind),
// the harp figure thins to the first half of each bar, a solo violin plays
// only the first five notes of the hook, the glass echoes them, and the bass
// climbs G, A, B to a held F# with a soft timpani roll: the lift back into
// the payoff.
//
// B minor; one borrowed colour, the F# major chord (the A#) at the end of
// each hook. 4/4 at 92 BPM; 16 steps to a bar, one step a 16th (a bar is
// about 2.6 s). A soft frame drum on one and the "and" of two, and a shaker
// from A1 on; that's all the percussion. The intro plays once; then it
// loops from A, 42 bars, about 1m50s:
//
//   intro   2 bars  the harp figure alone, wind
//   A       8 bars  THE HOOK on the piano and glockenspiel; the bass
//                   comes in with the second phrase
//   A1      8 bars  the flute takes it, a clarinet in thirds under it; the
//                   frame drum and the shaker start walking
//   B       8 bars  THE OLD ROAD: the oboe in D major; the ocarina answers
//                   with Ves's motif
//   C       8 bars  THE DRIFT: thinned out, the hook in pieces on a solo
//                   violin; the bass climbs into a held F#
//   A2      8 bars  THE PAYOFF: violins, flute and piano in octaves, the
//                   choir far back; it lands on F#
//   tail    2 bars  the harp figure alone, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Cinders on the Wind', name, section, bars, BAR);
const up = (steps, semitones) => steps.map((n) => (typeof n === 'number' ? n + semitones : n));

// --- Harmony, a bar each ---
const HOOK_CHORDS = 'Bm G D A Bm G Em F#';
const B_CHORDS = 'G D A Bm G D Em A';
const C_CHORDS = 'G G Em Em G A B F#';

// --- THE OSTINATO: one figure, never changing ---
const FIGURE = tune('B3 F#4 C#5 F#4 D5 F#4 C#5 F#4');
const ostinato = (bars) => repeat(FIGURE, bars);
// The drift: just the first half of each bar.
const THIN = tune('B3 F#4 C#5 F#4 . . . .');

// --- THE HOOK (sing it) ---
const HOOK = tune(`
  B4 C#5 D5 F#5 - - G5 F#5 | - - - - E5 D5 C#5 D5 | B4 C#5 D5 F#5 - - A5 G5 | F#5 - - - - - . . |
  B4 C#5 D5 F#5 - - G5 F#5 | - - E5 - D5 - C#5 - | D5 - E5 - F#5 - A5 - | F#5 - - - - - . . |
`);
// The clarinet a third (in the key) under the flute.
const THIRDS = tune(`
  G4 A4 B4 D5 - - E5 D5 | - - - - C#5 B4 A4 B4 | G4 A4 B4 D5 - - F#5 E5 | D5 - - - - - . . |
  G4 A4 B4 D5 - - E5 D5 | - - C#5 - B4 - A4 - | B4 - C#5 - D5 - F#5 - | C#5 - - - - - . . |
`);

// --- THE OLD ROAD (B): D major, long notes; Ves's motif answers ---
const ROAD = tune(`
  G5 - - - F#5 - E5 - | D5 - - - A4 - - - | C#5 - D5 - E5 - A5 - | F#5 - - - - - . . |
  G5 - - - F#5 - E5 - | D5 - - - B4 - D5 - | E5 - - - D5 - C#5 - | C#5 - - - - - . . |
`);
const VES = tune(`
  . . . . . . . . | . . . . A5 - A5 - | . . . . . . . . | F#5 - G5 - E5 - F#5 - |
  . . . . . . . . | . . . . A5 - A5 - | . . . . . . . . | . . . . . . . . |
`);

// --- THE DRIFT (C): the first five notes of the hook, and the glass echo ---
const PIECES = tune(`
  B4 C#5 D5 F#5 - - G5 - | - - - - . . . . | . . . . . . . . | . . . . . . . . |
  B4 C#5 D5 F#5 - - G5 - | - - - - F#5 - - - | A5 - - - - - - - | F#5 - - - - - . . |
`);
const ECHO = scatter(8, BAR, [[1, 4, 'B5'], [1, 6, 'C#6'], [1, 8, 'D6'], [2, 4, 'F#5'], [5, 12, 'D6'], [6, 10, 'C#6']]);

// --- Over the payoff: violins high and long ---
const DESCANT = tune(`
  D6 - - - - - - - | B5 - - - - - - - | A5 - - - - - - - | C#6 - - - - - - - |
  D6 - - - - - - - | B5 - - - - - - - | G5 - - - - - - - | A#5 - - - - - . . |
`);

// The bass: the root on one, the fifth on the "and" of three, low harp and
// a soft plucked double bass. (Nothing under E flat 2 on the harp.)
const BASS_SHAPE = [0, '-', '-', '-', '-', '-', '-', '-', '-', '-', 7, '-', '-', '-', '.', '.'];
const bassLine = (chords, octave = 2) => chords.split(/\s+/).filter(Boolean).flatMap((c) => {
  const root = midi(`${c.replace('m', '')}${octave}`);
  const low = root < 40 ? root + 12 : root;
  return BASS_SHAPE.map((p) => (typeof p === 'number' ? low + p : p));
});
const pizzLine = (chords) => chords.split(/\s+/).filter(Boolean).flatMap((c) => {
  const root = midi(`${c.replace('m', '')}1`);
  const low = root < 33 ? root + 12 : root;
  return [low, '-', '-', '-', '.', '.', '.', '.', '.', '.', low + 7, '-', '.', '.', '.', '.'];
});

// The walk: a frame drum on one and the "and" of two; a shaker in 8ths.
const WALK = hits('x.....x.........');
const SHAKE = hits('..x...x...x...x.');
// Wind: one gust every `every` bars.
const gusts = (bars, every, first = 0) => {
  const out = rest(bars);
  for (let b = first; b < bars; b += every) out[b * BAR] = 60;
  return out;
};
// The ash falling: high harp notes now and then (seeded).
const flakes = (chords, seed, chance = 0.12) => drops(chords, BAR, chance, seed, 2).map((n) => (typeof n === 'number' ? n - 12 : n));
const pedal = (note, bars) => [...held(note, bars * BAR - 2), '.', '.'];

export const ASH_HOOK_THEME = {
  title: 'Cinders on the Wind',
  bpm: 92,
  stepsPerBeat: 4,
  // An area song: level with the others (about -27 on tools/loudnessCheck.html).
  volume: 1.3,

  instruments: {
    // The ostinato: harp, ringing, a little to the left.
    harp: { sample: 'harp', volume: 0.15, ring: true, reverb: 0.45, pan: -0.25, humanize: { time: 0.008, volume: 0.14 } },
    // The bass: a low harp and a soft plucked double bass.
    harpLow: { sample: 'harp', volume: 0.16, ring: true, reverb: 0.4, pan: -0.05, humanize: { time: 0.008, volume: 0.1 } },
    pizz: { sample: 'bassPizz', volume: 0.12, ring: true, reverb: 0.4, pan: 0.05, muffle: 1200, humanize: { time: 0.008, volume: 0.1 } },
    // The hook.
    piano: { sample: 'grandPiano', volume: 0.28, ring: true, reverb: 0.5, pan: 0.05, humanize: { time: 0.01, volume: 0.12 } },
    glock: { sample: 'glock', volume: 0.05, ring: true, detune: -12, reverb: 0.6, pan: 0.25, echo: { time: 0.49, feedback: 0.2, mix: 0.18 } },
    flute: { sample: 'flute', volume: 0.17, attack: 0.05, release: 0.5, reverb: 0.55, pan: 0.2, humanize: { time: 0.01, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.15, attack: 0.05, release: 0.45, reverb: 0.5, pan: -0.15, humanize: { time: 0.01, volume: 0.1 } },
    oboe: { sample: 'oboe', volume: 0.2, attack: 0.08, release: 0.6, reverb: 0.55, pan: 0.15, humanize: { time: 0.012, volume: 0.1 } },
    ocarina: { sample: 'ocarina', volume: 0.12, attack: 0.06, release: 0.6, reverb: 0.7, pan: 0.35, humanize: { time: 0.012, volume: 0.1 } },
    soloViolin: { sample: 'soloViolin', volume: 0.12, attack: 0.15, release: 0.9, reverb: 0.65, pan: -0.1, muffle: 4000, humanize: { time: 0.012, volume: 0.1 } },
    violinsLead: { sample: 'violins', volume: 0.08, attack: 0.12, release: 0.8, reverb: 0.6, pan: 0.25, muffle: 3600 },
    // Soft strings and choir, far back.
    violas: { sample: 'violas', volume: 0.06, attack: 1, release: 1.6, reverb: 0.6, pan: -0.2, muffle: 1500 },
    violins: { sample: 'violins', volume: 0.05, attack: 1.2, release: 1.8, reverb: 0.65, pan: 0.3, muffle: 2600 },
    choir: { sample: 'choir', volume: 0.06, attack: 1.6, release: 2, reverb: 0.75, pan: -0.1, muffle: 1600 },
    // The ash and the embers.
    flakes: { sample: 'harp', volume: 0.06, ring: true, reverb: 0.7, pan: 0.4, echo: { time: 0.65, feedback: 0.25, mix: 0.2 }, humanize: { time: 0.02, volume: 0.25 } },
    glass: { sample: 'glass', volume: 0.06, ring: true, reverb: 0.65, pan: -0.35, echo: { time: 0.49, feedback: 0.25, mix: 0.2 } },
    wind: { sample: 'cymbalSwell', volume: 0.08, release: 0.6, reverb: 0.7, pan: 0.25, muffle: 1300 },
    roll: { sample: 'timpaniRoll', volume: 0.1, attack: 1, release: 1.2, reverb: 0.6, pan: -0.2, muffle: 500 },
    // The walk: one soft frame drum and a shaker.
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.1, ring: true, reverb: 0.4, muffle: 1600, humanize: { time: 0.006, volume: 0.2 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.035, reverb: 0.35, pan: 0.3, humanize: { time: 0.008, volume: 0.3 } },
  },

  sections: {
    intro: fit('intro', {
      harp: ostinato(2),
      wind: gusts(2, 2),
    }, 2),

    // THE HOOK on the piano and glockenspiel; the bass in from bar 5.
    A: fit('A', {
      piano: up(HOOK, 0),
      glock: [...rest(4), ...up(HOOK, 24).slice(4 * BAR)],
      harp: ostinato(8),
      harpLow: [...rest(4), ...bassLine('Bm G Em F#')],
      violas: [...rest(4), ...sustained('Bm G Em F#', BAR, 1, 3)],
      flakes: flakes(HOOK_CHORDS, 13),
      wind: gusts(8, 8, 4),
    }, 8),

    // The flute takes it, a clarinet in thirds under it; the walk starts.
    A1: fit('A1', {
      flute: up(HOOK, 12),
      clarinet: THIRDS,
      harp: ostinato(8),
      harpLow: bassLine(HOOK_CHORDS),
      pizz: pizzLine(HOOK_CHORDS),
      violas: sustained(HOOK_CHORDS, BAR, 1, 3),
      drum: repeat(WALK, 8),
      shaker: [...rest(2), ...repeat(SHAKE, 6)],
      glass: scatter(8, BAR, [[3, 10, 'F#5'], [3, 12, 'B5'], [3, 14, 'C#6']]),
      flakes: flakes(HOOK_CHORDS, 29, 0.08),
    }, 8),

    // THE OLD ROAD: the oboe in D major; the ocarina with Ves's motif.
    B: fit('B', {
      oboe: ROAD,
      ocarina: VES,
      harp: ostinato(8),
      harpLow: bassLine(B_CHORDS),
      pizz: pizzLine(B_CHORDS),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      violins: sustained(B_CHORDS, BAR, 2, 4),
      drum: repeat(WALK, 8),
      shaker: repeat(SHAKE, 8),
      flakes: flakes(B_CHORDS, 41, 0.1),
      wind: gusts(8, 8, 6),
    }, 8),

    // THE DRIFT: thinned out, the hook in pieces, the bass climbing to F#.
    C: fit('C', {
      soloViolin: PIECES,
      glass: ECHO,
      harp: [...repeat(THIN, 6), ...ostinato(2)],
      harpLow: [...pedal('G2', 2), ...pedal('E2', 2), ...pedal('G2', 1), ...pedal('A2', 1), ...pedal('B2', 1), ...pedal('F#2', 1)],
      violas: [...rest(2), ...sustained('Em Em G A B F#', BAR, 0, 3)],
      choir: [...rest(4), ...heldNotes('B3 C#4 D#4 C#4', BAR)],
      roll: [...rest(6), ...pedal('F#2', 2)],
      wind: gusts(8, 2),
      flakes: flakes(C_CHORDS, 53, 0.22),
      shaker: [...rest(6), ...hits('..x...x...x...x.'), ...hits('x.x.x.x.x.x.x...')],
    }, 8),

    // THE PAYOFF: violins, flute and piano in octaves; lands on F#.
    A2: fit('A2', {
      violinsLead: up(HOOK, 0),
      flute: up(HOOK, 12),
      piano: up(HOOK, 0),
      glock: up(HOOK, 24),
      clarinet: THIRDS,
      violins: DESCANT,
      harp: ostinato(8),
      harpLow: bassLine(HOOK_CHORDS),
      pizz: pizzLine(HOOK_CHORDS),
      violas: sustained(HOOK_CHORDS, BAR, 1, 3),
      choir: sustained(HOOK_CHORDS, BAR, 2, 3),
      drum: [...repeat(WALK, 7), ...hits('x...............')],
      shaker: [...repeat(SHAKE, 7), ...rest(1)],
      flakes: flakes(HOOK_CHORDS, 67, 0.08),
    }, 8),

    // The figure alone, round to A.
    tail: fit('tail', {
      harp: ostinato(2),
      harpLow: pedal('B2', 2),
      wind: gusts(2, 2),
      glass: scatter(2, BAR, [[1, 6, 'D6'], [1, 8, 'C#6'], [1, 10, 'B5']]),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
