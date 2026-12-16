import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, scatter, under,
  PETAL_CELL,
} from './parts/chapter7.js';

// "Everything's in Flower" (draft, 27 November 2026): the valley's song, chapter 7's first area theme (the
// Petal Road, the Paddy Steps, the river). Blossom on every branch, petals on the water, a road that wanders.
// The bright chapter starts here, so this is a tune you can whistle by the second time round: a flute over
// plucked strings, light on its feet. Soft (a harp, a plucked bass, a hand drum and a shaker; no cellos, no
// brass), but it skips.
//
// THE TUNE (sing it) opens with the chapter's PETAL CELL (parts/chapter7.js: 6 5 3 2, then 1, late): B A F#
// E, a gap, D. Then it climbs back up the same five notes to ask again. Four two-bar phrases: the cell and a
// climb; the cell and a higher climb; a long phrase from the top D; and the cell from F# (F# E D B, a gap,
// A) and home. It stays on the five notes D E F# A B the whole way: that is the place's colour. SAVED IN
// PETAL_TUNE so the fights, the bell, the rides and the trailer song can take it.
//
// The plucked strings: there is no koto recording in the set yet, so the koto here is the harp played
// dry and bright with a plucked violin on top of every note for the bite of the pick (`koto`, `pick`). The
// flute is the orchestra's, played breathy, with a lot of room on it. Swap either for a real recording in
// one line when there is one.
//
// B (the paddy steps): the chords open out (G A F#m Bm, the "going home" chords), an oboe in long notes over
// a flowing harp; the cell's first four notes come back as its last bar's pick-up.
// C (petals on the water): the band stops. The plucked strings say the cell alone, slow, three times, each
// a step lower down the five notes, each last note late; glass petals over it. The flute climbs back in.
// A2 (the payoff): flute and soft violins together, a clarinet a sixth under, bells on the cell.
//
// D major. 4/4 at 104 (one step a 16th, 16 to a bar; a bar is 2.3 s). The intro plays once (2 bars); then it
// loops from A, 50 bars, about 1m55s:
//   intro  2  the plucked strings skipping, alone
//   A      8  THE TUNE on the flute; plucked strings, plucked bass, a shaker
//   A1     8  the tune again, a clarinet a sixth under; the hand drum comes in
//   B      8  THE PADDY STEPS: an oboe, a flowing harp, soft violas
//   A1     8  the tune
//   C      8  PETALS ON THE WATER: the cell alone, slow, three times; the flute climbs back in
//   A2     8  THE PAYOFF: flute and violins, bells on the cell
//   tail   2  the plucked strings, a run down, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const riff = (text) => melody(text, 1);   // each token a 16th
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight("Everything's in Flower", name, section, bars, BAR);

// --- Harmony, a bar each ---
export const PETAL_CHORDS = 'D G D A Bm G A D';
const B_CHORDS = 'G A F#m Bm G A D A';
const C_CHORDS = 'Bm G D A Bm G Em A';

// --- THE TUNE, 8 bars, one token an 8th. Bars 1 and 3 are the petal cell. ---
export const PETAL_TUNE = `
  ${PETAL_CELL} | . . D5 E5 F#5 - A5 - | ${PETAL_CELL} | . . E5 F#5 A5 - B5 - |
  D6 - B5 A5 - F#5 A5 - | B5 - A5 F#5 E5 - D5 E5 | F#5 E5 D5 B4 . A4 - - | D5 - - - - - . . |
`;
const TUNE = tune(PETAL_TUNE);

// --- THE PADDY STEPS (B) ---
const STEPS = tune(`
  D5 - G5 - B5 - - A5 | A5 - - E5 - - C#5 E5 | F#5 - - A5 - - C#6 - | B5 - - - - - D5 F#5 |
  G5 - B5 - D6 - - B5 | C#6 - - A5 - - E5 - | F#5 - E5 D5 - E5 F#5 A5 | E5 - - - - - . . |
`);
const PICK_UP = [...rest(7), ...riff('. . . . . . . . B5 A5 F#5 E5 . . . .')];

// --- PETALS ON THE WATER (C): the cell slow, from D, from B, from A; then the flute climbs ---
const WATER = tune(`
  D6 - B5 - A5 - F#5 - | . . E5 - - - . . | B5 - A5 - F#5 - E5 - | . . D5 - - - . . |
  A5 - F#5 - E5 - D5 - | . . B4 - - - . . | . . . . . . . . | . . . . . . . . |
`);
const CLIMB = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | E5 - F#5 - A5 - B5 - | D6 - - - A5 - - - |
`);
const RUN_UP = [...rest(7), ...riff('. . . . . . . . A4 B4 D5 E5 F#5 A5 B5 D6')];
const withRun = WATER.map((n, i) => (typeof RUN_UP[i] === 'number' ? RUN_UP[i] : n));

// --- The plucked strings skipping (two bars, on the five notes: it fits every chord here) ---
const SKIP = riff(`
  D5 . A4 B4 . A4 F#5 . E5 . A4 B4 . A4 D5 . |
  B4 . A4 D5 . A4 E5 . F#5 . A4 E5 . A4 B4 .
`);
const skip = (bars) => repeat(SKIP, bars / 2);
const RUN_DOWN = riff('D5 . A4 B4 . A4 F#5 . D6 B5 A5 F#5 E5 D5 B4 A4');

// --- The harp (root, tenth, fifth, tenth in quarters; flowing 8ths for B), the bass, the drums ---
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const STRUM = [0, '-', '-', '-', 'tenth', '-', '-', '-', 7, '-', '-', '-', 'tenth', '-', '-', '-'];
const strum = (chords) => chordLine(chords, STRUM, 2).map(up(41));
const FLOW = [0, '-', 7, '-', 'tenth', '-', 12, '-', 'tenth', '-', 7, '-', 'tenth', '-', 7, '-'];
const flow = (chords) => chordLine(chords, FLOW, 2).map(up(41));
const BASS = [0, '.', '.', '.', '.', '.', 7, '.', 0, '.', '.', '.', 7, '.', '.', '.'];
const bass = (chords) => chordLine(chords, BASS, 2);
const BASS_ONE = [0, ...Array(15).fill('.')];
const HALVES = [0, '-', '-', '-', '-', '-', '-', '-', 7, '-', '-', '-', '-', '-', '-', '-'];
const SHAKE = 'x.x.x.x.x.x.x.x.';
const DRUM = 'x.....x...x.....';
const DRUM_FULL = 'x.....x...x...x.';
const DRUM_SLOW = 'x.........x.....';
// A wooden tap (the clay drum's finger tap, note 64) on the off beats.
const taps = (bars) => repeat(hits('....x.......x.x.').map((h) => (h === 'x' ? 64 : h)), bars);
// Bells on the cell where the tune says it (bars 1, 3 and 7).
const CELL_BELLS = tune(`
  ${PETAL_CELL} | . . . . . . . . | ${PETAL_CELL} | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | F#5 E5 D5 B4 . A4 - - | . . . . . . . . |
`);

export const PETAL_ROAD_THEME = {
  title: "Everything's in Flower",
  bpm: 104,
  stepsPerBeat: 4,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.4,

  instruments: {
    flute: { sample: 'flute', volume: 0.17, attack: 0.05, release: 0.5, reverb: 0.6, pan: 0.1, muffle: 6000, humanize: { time: 0.014, volume: 0.1 } },
    oboe: { sample: 'oboe', volume: 0.1, attack: 0.07, release: 0.6, reverb: 0.55, pan: -0.1, muffle: 3600, humanize: { time: 0.012, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.09, attack: 0.07, release: 0.5, reverb: 0.5, pan: -0.2, humanize: { time: 0.012, volume: 0.1 } },
    koto: { sample: 'harp', volume: 0.13, ring: true, reverb: 0.3, pan: -0.25, humanize: { time: 0.008, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.06, ring: true, reverb: 0.25, pan: -0.25, humanize: { time: 0.008, volume: 0.15 } },
    harp: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.5, pan: 0.2, humanize: { time: 0.01, volume: 0.12 } },
    bass: { sample: 'bassPizz', volume: 0.15, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.008, volume: 0.12 } },
    violas: { sample: 'violas', volume: 0.055, attack: 0.8, release: 1.4, reverb: 0.6, pan: -0.15, muffle: 1800 },
    violins: { sample: 'violins', volume: 0.07, attack: 0.2, release: 0.9, reverb: 0.65, pan: 0.25, muffle: 3200 },
    violinsPad: { sample: 'violins', volume: 0.045, attack: 0.9, release: 1.5, reverb: 0.7, pan: 0.3, muffle: 2600 },
    bells: { sample: 'glock', volume: 0.045, ring: true, reverb: 0.6, pan: 0.3, echo: { time: 0.43, feedback: 0.2, mix: 0.18 } },
    glass: { sample: 'glass', volume: 0.05, ring: true, reverb: 0.75, pan: 0.35, echo: { time: 0.58, feedback: 0.3, mix: 0.3 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.03, ring: true, reverb: 0.3, pan: 0.3, humanize: { time: 0.006, volume: 0.3 } },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.075, ring: true, reverb: 0.4, muffle: 1600, humanize: { time: 0.008, volume: 0.25 } },
    tap: { sample: 'clayDrum', volume: 0.04, ring: true, reverb: 0.35, pan: -0.3, humanize: { time: 0.008, volume: 0.3 } },
  },

  sections: {
    intro: fit('intro', {
      koto: skip(2),
      pick: skip(2),
      harp: strum('D D'),
      shaker: [...rest(1), ...hits(SHAKE)],
    }, 2),

    A: fit('A', {
      flute: TUNE,
      koto: skip(8),
      pick: skip(8),
      harp: strum(PETAL_CHORDS),
      bass: bass(PETAL_CHORDS),
      shaker: repeat(hits(SHAKE), 8),
    }, 8),

    A1: fit('A1', {
      flute: TUNE,
      clarinet: under(TUNE, 5, 'D4'),
      koto: skip(8),
      pick: skip(8),
      harp: strum(PETAL_CHORDS),
      bass: bass(PETAL_CHORDS),
      violas: sustained(PETAL_CHORDS, BAR, 1, 3),
      shaker: repeat(hits(SHAKE), 8),
      drum: repeat(hits(DRUM), 8),
      tap: taps(8),
    }, 8),

    B: fit('B', {
      oboe: STEPS,
      harp: flow(B_CHORDS),
      bass: chordLine(B_CHORDS, BASS_ONE, 2),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      violinsPad: sustained(B_CHORDS, BAR, 2, 4),
      koto: PICK_UP,
      pick: PICK_UP,
      drum: repeat(hits(DRUM_SLOW), 8),
    }, 8),

    C: fit('C', {
      koto: withRun,
      pick: WATER,
      flute: CLIMB,
      violas: sustained(C_CHORDS, BAR, 1, 3),
      violinsPad: sustained(C_CHORDS, BAR, 2, 4),
      harp: chordLine(C_CHORDS, HALVES, 3),
      glass: scatter(8, BAR, [[0, 12, 'F#6'], [1, 10, 'D6'], [2, 12, 'B5'], [3, 10, 'F#6'], [4, 12, 'D6'], [5, 10, 'F#6']]),
    }, 8),

    A2: fit('A2', {
      flute: TUNE,
      violins: TUNE,
      clarinet: under(TUNE, 5, 'D4'),
      bells: transpose(CELL_BELLS, 12),
      koto: skip(8),
      pick: skip(8),
      harp: flow(PETAL_CHORDS),
      bass: bass(PETAL_CHORDS),
      violas: sustained(PETAL_CHORDS, BAR, 1, 3),
      violinsPad: sustained(PETAL_CHORDS, BAR, 2, 4),
      shaker: repeat(hits(SHAKE), 8),
      drum: repeat(hits(DRUM_FULL), 8),
      tap: taps(8),
    }, 8),

    tail: fit('tail', {
      koto: [...SKIP.slice(0, BAR), ...RUN_DOWN],
      pick: [...SKIP.slice(0, BAR), ...RUN_DOWN],
      harp: strum('D A'),
      shaker: repeat(hits(SHAKE), 2),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'A1', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
