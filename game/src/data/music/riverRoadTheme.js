import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, scatter, under,
} from './parts/chapter7.js';

// "Carp on the Wind" (draft, 11 December 2026): the River Road, where chapter 7's second act opens. The bell
// has rung. The road runs down out of the valley through frosty orchards, a well village, a village of cloth
// carp on poles, a tea stall, to the hill where the white town shows by the sea. Travelling music: bright,
// hopeful, a tune you whistle walking, with the wind in it; and one cold chord under the brightness, because
// the frost is coming down the road behind you.
//
// THE TUNE (sing it) is a whistle (an ocarina): a long note and a skip up the chord, G, B D, then back down
// B A G, like a streamer lifting and falling. Bar 2 answers low; bar 3 lifts higher (to E); bar 4 hangs on the
// top D. The second half walks down from G, and in bar 6 THE COLD CHORD comes (C minor where C major should
// be: the tune touches E flat once) before it skips home. The hook is bar 1: G - B D - B A G.
//
// THE WALK keeps time: a plucked bass on every beat, root and fifth, like two feet; a hand drum on one and
// three; a wooden tap between; plucked strings skipping up and down each chord (the harp dry with a plucked
// violin on top, as in the valley).
//
// The valley's PETAL CELL (parts/chapter7.js: 6 5 3 2, then 1, late) is not this tune. It comes once, in C,
// slow and far off on the plucked strings, in this song's key (E D B A, a gap, G): the valley, looked back at.
//
// Soft all the way (area-music rules): ocarina, flute, a solo violin, harp, plucked strings, soft violas and
// violins. No cellos, no brass.
//
// B (the orchards): E minor, a solo violin in long notes over a flowing harp; frost on the branches (glass).
// C (the hill): the walk stops. A gust; the valley's cell twice, far off; then two cold bright chords that do
// not belong (E flat, F) and the flute climbing over them into G: the white town, the sea, the mountain.
// B2 (the road on): the orchard tune again with the band walking, flute and violins.
// A2 (the payoff): ocarina, flute and soft violins together, a clarinet a sixth under, bells on the hook.
//
// G major. 4/4 at 112 (one step a 16th, 16 to a bar; a bar is 2.1 s). The intro plays once (2 bars); then it
// loops from A, 58 bars, about 2m04s:
//   intro  2  a gust, the plucked strings skipping, alone
//   A      8  THE TUNE on the ocarina; plucked strings, the walking bass, a shaker
//   A1     8  the tune again, a clarinet a sixth under; the hand drum and the tap come in
//   B      8  THE ORCHARDS: a solo violin, a flowing harp, soft violas, frost
//   A1     8  the tune
//   C      8  THE HILL: a gust, the valley's cell far off, the cold chords, the flute climbs
//   B2     8  THE ROAD ON: the orchard tune, flute and violins, the band walking
//   A2     8  THE PAYOFF: ocarina, flute and violins, bells on the hook
//   tail   2  the plucked strings, a run up, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const riff = (text) => melody(text, 1);   // each token a 16th
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Carp on the Wind', name, section, bars, BAR);
// Put `part` over `track` from bar `at` (counting from 0).
const splice = (track, at, part) => track.map((n, i) => (i >= at * BAR && i < at * BAR + part.length ? part[i - at * BAR] : n));

// --- Harmony, a bar each. Bar 6 of the tune is the cold chord. ---
const A_CHORDS = 'G C G D Em Cm D G';
const B_CHORDS = 'Em C G D Em C Am D';
const C_CHORDS = 'Em C Em C Eb F G D';

// --- THE TUNE, 8 bars, one token an 8th. Bar 1 is the hook. ---
export const ROAD_TUNE = `
  G5 - B5 D6 - B5 A5 G5 | E5 - G5 - - - D5 E5 | G5 - B5 D6 - B5 D6 E6 | D6 - - - - - B5 A5 |
  G5 - E5 G5 - B5 A5 G5 | C6 - G5 Eb5 - G5 - - | A5 - B5 A5 F#5 - A5 - | G5 - - - - - . . |
`;
const TUNE = tune(ROAD_TUNE);
// The clarinet a sixth under; in the cold bar it takes the chord's own notes.
const UNDER = splice(under(TUNE, 5, 'G4'), 5, tune('G5 - Eb5 C5 - Eb5 - -'));

// --- THE ORCHARDS (B) ---
const ORCHARD = tune(`
  B5 - - G5 - E5 G5 - | E5 - - G5 - - C6 - | B5 - - D6 - B5 G5 - | A5 - - - - - F#5 A5 |
  B5 - - G5 - E5 G5 B5 | C6 - - E6 - - C6 - | A5 - C6 - E6 - - D6 | - - - - - - . . |
`);

// --- THE HILL (C): the valley's cell in G, twice, slow; then the flute climbs the cold chords ---
const VALLEY = tune(`
  E6 - D6 - B5 - A5 - | . . G5 - - - . . | B5 - A5 - G5 - E5 - | . . D5 - - - . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
`);
const CLIMB = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  G5 - Bb5 - Eb6 - - - | A5 - C6 - F6 - - - | D6 - - - B5 - G5 - | A5 - - - - - . . |
`);

// --- The plucked strings skipping up and down each chord (root, fifth, octave, tenth) ---
const SKIP = [0, '.', 7, 12, '.', 7, 'tenth', '.', 12, '.', 7, 12, '.', 7, 0, '.'];
const skip = (chords) => chordLine(chords, SKIP, 4);
const RUN_UP = riff('D5 . A4 D5 . A4 F#5 . D5 E5 G5 A5 B5 D6 E6 .');

// --- The harp, the walking bass, the drums ---
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const STRUM = [0, '-', '-', '-', 7, '-', '-', '-', 'tenth', '-', '-', '-', 7, '-', '-', '-'];
const strum = (chords) => chordLine(chords, STRUM, 2).map(up(41));
const FLOW = [0, '-', 7, '-', 12, '-', 'tenth', '-', 19, '-', 'tenth', '-', 12, '-', 7, '-'];
const flow = (chords) => chordLine(chords, FLOW, 2).map(up(41));
const HALVES = [0, '-', '-', '-', '-', '-', '-', '-', 7, '-', '-', '-', '-', '-', '-', '-'];
const WALK = [0, '.', '.', '.', 7, '.', '.', '.', 0, '.', '.', '.', 7, '.', '.', '.'];
const walk = (chords) => chordLine(chords, WALK, 2);
const BASS_ONE = [0, ...Array(15).fill('.')];
const SHAKE = 'x.x.x.x.x.x.x.x.';
const DRUM = 'x.......x.....x.';
const DRUM_SLOW = 'x.........x.....';
// A wooden tap (the clay drum's finger tap, note 64) between the steps.
const taps = (bars) => repeat(hits('....x..x....x...').map((h) => (h === 'x' ? 64 : h)), bars);
// Bells on the hook where the tune says it (bars 1, 3 and 5).
const HOOK_BELLS = tune(`
  G5 - B5 D6 - B5 A5 G5 | . . . . . . . . | G5 - B5 D6 - . . . | . . . . . . . . |
  G5 - E5 G5 - . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
`);
// Frost on the branches.
const frost = (bars) => scatter(bars, BAR, Array.from({ length: bars }, (_, b) => [b, [10, 12, 6, 12][b % 4], ['B5', 'G5', 'E5', 'D6'][b % 4]]));

export const RIVER_ROAD_THEME = {
  title: 'Carp on the Wind',
  bpm: 112,
  stepsPerBeat: 4,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.4,

  instruments: {
    whistle: { sample: 'ocarina', volume: 0.14, attack: 0.04, release: 0.4, reverb: 0.55, pan: 0.1, humanize: { time: 0.014, volume: 0.1 } },
    flute: { sample: 'flute', volume: 0.13, attack: 0.06, release: 0.6, reverb: 0.65, pan: -0.1, muffle: 6000, humanize: { time: 0.014, volume: 0.1 } },
    soloViolin: { sample: 'soloViolin', volume: 0.085, attack: 0.18, release: 0.8, reverb: 0.65, pan: -0.15, muffle: 4000, humanize: { time: 0.014, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.08, attack: 0.07, release: 0.5, reverb: 0.5, pan: -0.2, humanize: { time: 0.012, volume: 0.1 } },
    koto: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.3, pan: -0.25, humanize: { time: 0.008, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.055, ring: true, reverb: 0.25, pan: -0.25, humanize: { time: 0.008, volume: 0.15 } },
    harp: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.5, pan: 0.2, humanize: { time: 0.01, volume: 0.12 } },
    bass: { sample: 'bassPizz', volume: 0.14, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.008, volume: 0.12 } },
    violas: { sample: 'violas', volume: 0.055, attack: 0.8, release: 1.4, reverb: 0.6, pan: -0.15, muffle: 1800 },
    violins: { sample: 'violins', volume: 0.065, attack: 0.2, release: 0.9, reverb: 0.65, pan: 0.25, muffle: 3200 },
    violinsPad: { sample: 'violins', volume: 0.045, attack: 0.9, release: 1.5, reverb: 0.7, pan: 0.3, muffle: 2600 },
    choir: { sample: 'choir', volume: 0.03, attack: 1.2, release: 1.8, reverb: 0.85, pan: 0, muffle: 2200 },
    vibes: { sample: 'vibesBowed', volume: 0.04, attack: 0.8, release: 1.8, reverb: 0.8, pan: 0.3 },
    bells: { sample: 'glock', volume: 0.04, ring: true, reverb: 0.6, pan: 0.3, echo: { time: 0.4, feedback: 0.2, mix: 0.18 } },
    glass: { sample: 'glass', volume: 0.04, ring: true, reverb: 0.75, pan: 0.35, echo: { time: 0.54, feedback: 0.3, mix: 0.3 } },
    wind: { sample: 'windGust', volume: 0.06, ring: true, reverb: 0.6, pan: 0.25, muffle: 2200 },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.03, ring: true, reverb: 0.3, pan: 0.3, humanize: { time: 0.006, volume: 0.3 } },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.07, ring: true, reverb: 0.4, muffle: 1600, humanize: { time: 0.008, volume: 0.25 } },
    tap: { sample: 'clayDrum', volume: 0.04, ring: true, reverb: 0.35, pan: -0.3, humanize: { time: 0.008, volume: 0.3 } },
  },

  sections: {
    intro: fit('intro', {
      wind: scatter(2, BAR, [[0, 0, 'D4']]),
      koto: skip('G G'),
      pick: skip('G G'),
      harp: strum('G G'),
      shaker: [...rest(1), ...hits(SHAKE)],
    }, 2),

    A: fit('A', {
      whistle: TUNE,
      koto: skip(A_CHORDS),
      pick: skip(A_CHORDS),
      harp: strum(A_CHORDS),
      bass: walk(A_CHORDS),
      shaker: repeat(hits(SHAKE), 8),
    }, 8),

    A1: fit('A1', {
      whistle: TUNE,
      clarinet: UNDER,
      koto: skip(A_CHORDS),
      pick: skip(A_CHORDS),
      harp: strum(A_CHORDS),
      bass: walk(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      shaker: repeat(hits(SHAKE), 8),
      drum: repeat(hits(DRUM), 8),
      tap: taps(8),
    }, 8),

    B: fit('B', {
      soloViolin: ORCHARD,
      harp: flow(B_CHORDS),
      bass: chordLine(B_CHORDS, BASS_ONE, 2),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      violinsPad: sustained(B_CHORDS, BAR, 2, 4),
      glass: frost(8),
      drum: repeat(hits(DRUM_SLOW), 8),
    }, 8),

    C: fit('C', {
      wind: scatter(8, BAR, [[0, 0, 'D#4'], [4, 0, 'C#4']]),
      koto: VALLEY,
      pick: VALLEY,
      flute: CLIMB,
      vibes: sustained(C_CHORDS, BAR, 2, 4),
      choir: sustained(C_CHORDS, BAR, 1, 4),
      violas: sustained(C_CHORDS, BAR, 0, 3),
      harp: chordLine(C_CHORDS, HALVES, 3),
      glass: scatter(8, BAR, [[0, 12, 'B5'], [2, 12, 'G5'], [4, 8, 'G5'], [5, 8, 'A5']]),
    }, 8),

    B2: fit('B2', {
      flute: ORCHARD,
      violins: ORCHARD,
      clarinet: under(ORCHARD, 5, 'G4'),
      koto: skip(B_CHORDS),
      pick: skip(B_CHORDS),
      harp: flow(B_CHORDS),
      bass: walk(B_CHORDS),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      shaker: repeat(hits(SHAKE), 8),
      drum: repeat(hits(DRUM), 8),
    }, 8),

    A2: fit('A2', {
      whistle: TUNE,
      flute: TUNE,
      violins: TUNE,
      clarinet: UNDER,
      bells: transpose(HOOK_BELLS, 12),
      koto: skip(A_CHORDS),
      pick: skip(A_CHORDS),
      harp: flow(A_CHORDS),
      bass: walk(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      violinsPad: sustained(A_CHORDS, BAR, 2, 4),
      shaker: repeat(hits(SHAKE), 8),
      drum: repeat(hits(DRUM), 8),
      tap: taps(8),
    }, 8),

    tail: fit('tail', {
      koto: [...skip('C'), ...RUN_UP],
      pick: [...skip('C'), ...RUN_UP],
      harp: strum('C D'),
      bass: walk('C D'),
      shaker: repeat(hits(SHAKE), 2),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'A1', 'C', 'B2', 'A2', 'tail'],
  loopFrom: 1,
};
