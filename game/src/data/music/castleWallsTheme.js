import { melody, rest as restBars, chordLine, tight, transpose, scatter } from './parts/chapter7.js';

// "Rime on the Slates" (draft, 15 December 2026): the Castle Walls, chapter 7's area 13. The small hours
// after the festival: the moat frozen white, rime on every roof, the town's last fires far below. A clear,
// cold, quiet night. Pretty and a little sly; never sad, never tense. Soft all the way: no brass, no kit,
// no big strings.
//
// THE HUM (sing it) is the festival tune's first bar ("Everybody's Out", festivalNightTheme.js) at half
// speed, one note at a time on plucked strings, as if somebody is still humming it on the way home: the
// petal cell at a walk (B A F# E, a gap, D, late as ever), and then the two knocks on A. In the festival
// the two knocks were the big drum; up here they are THE WATCHMAN'S TWO KNOCKS on a wood block (tock ...
// tock), and they start the song alone. After that the tune is its own: it turns the cell up at the end
// (a question), climbs to the roofs, and comes home on the cell's late note.
//
// THE THING UNDER THE MOAT: at the end of every sixteen bars the song stops, and one very low C natural is
// bowed under the silence. It is not in the key (it is the flat second of B minor, the same wrong step the
// Old Catfish's song leans on: "Sleep It Off", oldCatfishTheme.js, G minor with its A flat). Then the hum
// starts again as if nothing had happened.
//
// The plucked strings are the harp played dry with a plucked violin on every note (`koto`, `pick`), as in
// the valley and the town. The frozen petals are glass and small bells. The wood block is the clay drum
// set's high log.
//
// B minor for the knocks and the gardens, D major at the tune. 4/4 at 92 (one step a 16th, 16 to a bar; a
// bar is 2.6 s). The intro plays once (4 bars); then it loops from A, 56 bars, about 2m26s:
//   intro  4  THE WATCHMAN'S TWO KNOCKS alone; a harp finds B minor
//   A     16  THE HUM on plucked strings, twice; a slow harp; soft violins the second time. The low C
//   B     16  THE ROOFS: the cell turned upwards on a low flute, harp runs, the hum answering. The low C
//   A2    16  the hum an octave up with glass on it; the flute's counter-line under it. The low C
//   C      8  THE GARDENS: B minor, a low flute and a harp, nothing else; round to A
//
// The gardens' quiet mix is castleWallsGardenTheme.js: this song bar for bar, flute and harps only.

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const riff = (text) => melody(text, 1);   // each token a 16th
const long = (text) => melody(text, 16);  // each token a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Rime on the Slates', name, section, bars, BAR);
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
// A track with a few whole bars written in and the rest silent: { barIndex: steps }.
const place = (bars, written) => Array.from({ length: bars }, (_, i) => written[i] ?? rest(1)).flat();

// --- Harmony, a bar each (the sixteenth bar of A, B and A2 has none: it is the low C's) ---
const A_CHORDS = 'D D G A Bm G A D  D D G A Bm G D';
const B_CHORDS = 'G A F#m Bm G A D D  G A F#m Bm Em G A';
const C_CHORDS = 'Bm G D A Bm G Em A';

// --- THE HUM (A): 15 bars and a bar of nothing. Bars 1 and 2 are the festival's first bar at half speed. ---
export const CASTLE_HUM = 'B4 A4 F#4 E4 . D4 - - | A4 - - - A4 - . .';
const HUM_TEXT = `
  ${CASTLE_HUM} | B4 A4 F#4 E4 . F#4 - - | . . A4 - B4 - D5 - |
  E5 - D5 B4 - A4 B4 - | D5 - B4 A4 - F#4 - . | E4 - F#4 A4 - B4 A4 - | F#4 - - - . . A4 . |
  ${CASTLE_HUM} | B4 A4 F#4 E4 . F#4 - - | . . A4 - B4 - D5 - |
  F#5 - E5 D5 - B4 D5 - | E5 - D5 B4 - A4 F#4 - | E4 - F#4 A4 . D4 - - | . . . . . . . . |
`;
const HUM = tune(HUM_TEXT);
// The glass on the cell, where the hum says it (bars 1, 3, 9 and 11), for A2 (an octave up with the hum).
const HUM_GLASS = transpose(tune(`
  B4 A4 F#4 E4 . D4 - - | . . . . . . . . | B4 A4 F#4 E4 . F#4 - - | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  B4 A4 F#4 E4 . D4 - - | . . . . . . . . | B4 A4 F#4 E4 . F#4 - - | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
`), 12);
// Small bells on the two knocks, far up.
const KNOCK_BELLS = place(16, { 1: tune('A6 - - - A6 - . .'), 9: tune('A6 - - - A6 - . .') });

// --- THE ROOFS (B): the cell turned upwards (D E F# A, a gap, B), the knocks falling a fourth. ---
const ROOFS = tune(`
  D5 E5 F#5 A5 . B5 - - | A5 - - - E5 - . . | C#5 E5 F#5 A5 . C#6 - - | B5 - - - F#5 - D5 - |
  E5 - D5 B4 - D5 E5 - | F#5 - E5 C#5 - E5 A5 - | F#5 - - - - - A5 B5 | A5 - - - - - . . |
  D5 E5 F#5 A5 . B5 - - | A5 - - - E5 - . . | C#5 E5 F#5 A5 . C#6 - - | D6 - - - B5 - F#5 - |
  G5 - F#5 E5 - B4 E5 - | D5 - B4 G4 - B4 D5 - | E5 - - - C#5 - . . | . . . . . . . . |
`);
const ROOF_BELLS = place(16, { 0: tune('D6 E6 F#6 A6 . B6 - -'), 8: tune('D6 E6 F#6 A6 . B6 - -') });
// Harp runs in the holes the flute leaves; the last one slides down towards the thing under the moat.
const ROOF_RUNS = place(16, {
  1: riff('. . . . . . . . . . . . A4 C#5 E5 A5'),
  7: riff('. . . . . . . . D5 F#5 A5 B5 D6 F#6 A6 .'),
  9: riff('. . . . . . . . . . . . E5 A5 C#6 E6'),
  14: riff('. . . . . . . . . A5 E5 C#5 A4 E4 C#4 A3'),
});
// The hum answering from below, under the flute's long note.
const ROOF_HUM = place(16, { 7: tune('B4 A4 F#4 E4 . D4 - -') });

// --- A2: the low flute's counter-line under the hum ---
const COUNTER = tune(`
  . . . . . . F#4 A4 | D5 - - - C#5 - B4 - | G4 - - - - - B4 D5 | E5 - - - C#5 - - - |
  D5 - - - - - F#5 - | D5 - - - B4 - - - | C#5 - - - E5 - - - | D5 - - - - - . . |
  . . . . . . F#4 A4 | D5 - - - C#5 - B4 - | G4 - - - - - B4 D5 | E5 - - - C#5 - A4 - |
  B4 - - - D5 - - - | B4 - - - G4 - - - | E4 - - - F#4 - . . | . . . . . . . . |
`);

// --- THE GARDENS (C): B minor, the flute's own tune ---
const GARDENS = tune(`
  F#4 - B4 - - C#5 D5 - | B4 - - - G4 - - . | A4 - D5 - - E5 F#5 - | E5 - - - C#5 - - . |
  D5 - C#5 B4 - F#4 B4 - | D5 - - B4 - G4 - - | E4 - G4 B4 - E5 - D5 | C#5 - - - - - . . |
`);

// --- The harp: slow steps under the hum, flowing 8ths on the roofs and in the gardens ---
const STEPS = [0, '-', '-', '-', 7, '-', '-', '-', 12, '-', '-', '-', 7, '-', '-', '-'];
const steps = (chords) => chordLine(chords, STEPS, 2).map(up(43));
const FLOW = [0, '-', 7, '-', 'tenth', '-', 12, '-', 'tenth', '-', 7, '-', 'tenth', '-', 7, '-'];
const flow = (chords) => chordLine(chords, FLOW, 2).map(up(41));
// The plucked bass: the root, and in A2 the fifth on the third beat.
const ROOT = [0, ...Array(15).fill('.')];
const ROOT_FIFTH = [0, ...Array(7).fill('.'), 7, ...Array(7).fill('.')];
const roots = (chords, pattern = ROOT) => chordLine(chords, pattern, 2);

// --- Soft violins held high, two lines, a bar a note ---
const HIGH_A = long('A5 A5 B5 A5 B5 B5 A5 A5  A5 A5 B5 A5 B5 B5 A5 .');
const HIGH_A_UNDER = long('F#5 F#5 G5 E5 F#5 G5 E5 F#5  F#5 F#5 G5 E5 F#5 G5 F#5 .');
const HIGH_B = long('B5 A5 A5 B5 B5 A5 A5 -  B5 A5 A5 B5 B5 B5 A5 .');
const HIGH_B_UNDER = long('G5 E5 F#5 F#5 G5 E5 F#5 -  G5 E5 F#5 F#5 G5 G5 E5 .');
const secondHalf = (track) => [...rest(8), ...track.slice(8 * BAR)];

// --- THE WATCHMAN'S TWO KNOCKS (the wood block: the clay drum set's high log, note 67) ---
const KNOCKS = [67, ...Array(7).fill('.'), 67, ...Array(7).fill('.')];
const knocks = (bars, on) => place(bars, Object.fromEntries(on.map((i) => [i, KNOCKS])));

// --- THE THING UNDER THE MOAT: one low C natural in the sixteenth bar ---
const LOW_C = [...rest(15), 36, ...Array(10).fill('-'), ...Array(5).fill('.')];

// --- The frozen petals: single notes of glass, here and there ---
const PETALS_A = scatter(16, BAR, [[3, 0, 'E6'], [5, 14, 'B5'], [7, 8, 'D6'], [7, 12, 'A5'], [11, 0, 'E6'], [13, 14, 'F#5'], [14, 12, 'D6']]);
const PETALS_B = scatter(16, BAR, [[3, 12, 'D6'], [6, 8, 'A5'], [11, 12, 'B5'], [13, 14, 'D6']]);

export const CASTLE_WALLS_THEME = {
  title: 'Rime on the Slates',
  bpm: 92,
  stepsPerBeat: 4,
  // An area song, and a quiet one: a little under the others (tools/loudnessCheck.html).
  volume: 1.9,

  instruments: {
    koto: { sample: 'harp', volume: 0.15, ring: true, reverb: 0.35, pan: -0.15, humanize: { time: 0.012, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.06, ring: true, reverb: 0.3, pan: -0.15, humanize: { time: 0.012, volume: 0.15 } },
    harp: { sample: 'harp', volume: 0.1, ring: true, reverb: 0.55, pan: 0.2, humanize: { time: 0.012, volume: 0.12 } },
    run: { sample: 'harp', volume: 0.07, ring: true, reverb: 0.6, pan: 0.35, humanize: { time: 0.008, volume: 0.12 } },
    flute: { sample: 'flute', volume: 0.15, attack: 0.05, release: 0.45, reverb: 0.6, pan: 0.1, muffle: 4800, humanize: { time: 0.014, volume: 0.1 } },
    glass: { sample: 'glass', volume: 0.06, ring: true, reverb: 0.65, pan: 0.3, humanize: { time: 0.012, volume: 0.2 } },
    bells: { sample: 'glock', volume: 0.022, ring: true, reverb: 0.65, pan: -0.3 },
    violins: { sample: 'violins', volume: 0.04, attack: 0.9, release: 1.6, reverb: 0.65, pan: 0.2, muffle: 3000 },
    violinsUnder: { sample: 'violins', volume: 0.035, attack: 0.9, release: 1.6, reverb: 0.65, pan: -0.2, muffle: 2600 },
    bass: { sample: 'bassPizz', volume: 0.11, ring: true, reverb: 0.35, pan: 0.05, humanize: { time: 0.01, volume: 0.12 } },
    block: { sample: 'clayDrum', volume: 0.07, ring: true, reverb: 0.55, pan: -0.25, humanize: { time: 0.006, volume: 0.12 } },
    // The bowed low string for the one wrong note.
    low: { sample: 'cellos', volume: 0.16, attack: 0.35, release: 1.8, reverb: 0.5, muffle: 700 },
  },

  sections: {
    // THE WATCHMAN'S TWO KNOCKS alone; a harp finds B minor.
    intro: fit('intro', {
      block: knocks(4, [0, 2]),
      harp: place(4, { 1: tune('B2 F#3 B3 D4 F#4 - - -'), 3: tune('B2 F#3 B3 D4 A4 - - -') }),
      glass: scatter(4, BAR, [[1, 12, 'F#5'], [3, 12, 'E6']]),
    }, 4),

    // THE HUM, twice; the low C under the silence.
    A: fit('A', {
      koto: HUM,
      pick: HUM,
      harp: [...steps(A_CHORDS), ...rest(1)],
      bass: [...roots(A_CHORDS), ...rest(1)],
      violins: secondHalf(HIGH_A),
      violinsUnder: secondHalf(HIGH_A_UNDER),
      glass: PETALS_A,
      block: knocks(16, [1, 5, 9, 13]),
      low: LOW_C,
    }, 16),

    // THE ROOFS: the cell turned upwards on the flute; harp runs; the hum answers from below.
    B: fit('B', {
      flute: ROOFS,
      koto: ROOF_HUM,
      pick: ROOF_HUM,
      harp: [...flow(B_CHORDS), ...rest(1)],
      run: ROOF_RUNS,
      bass: [...roots(B_CHORDS), ...rest(1)],
      violins: HIGH_B,
      violinsUnder: HIGH_B_UNDER,
      bells: ROOF_BELLS,
      glass: PETALS_B,
      block: knocks(16, [1, 9]),
      low: LOW_C,
    }, 16),

    // The hum an octave up with glass on it; the flute's counter-line under it.
    A2: fit('A2', {
      koto: transpose(HUM, 12),
      pick: HUM,   // the plucked violin stays down an octave
      glass: HUM_GLASS,
      bells: KNOCK_BELLS,
      flute: COUNTER,
      harp: [...flow(A_CHORDS), ...rest(1)],
      bass: [...roots(A_CHORDS, ROOT_FIFTH), ...rest(1)],
      violins: HIGH_A,
      violinsUnder: HIGH_A_UNDER,
      block: knocks(16, [1, 5, 9, 13]),
      low: LOW_C,
    }, 16),

    // THE GARDENS: a low flute and a harp, nothing else.
    C: fit('C', {
      flute: GARDENS,
      harp: flow(C_CHORDS),
    }, 8),
  },

  order: ['intro', 'A', 'B', 'A2', 'C'],
  loopFrom: 1,
};
