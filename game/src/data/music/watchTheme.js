import {
  melody, repeat, hits, midi, sustained, rest as restBars, held, chordLine, tight, scatter,
} from './parts/chapter6.js';

// "Somebody's Still Up" (draft, 26 November 2026): the song for the Watch, the High Downs' hub: a walled yard,
// a tower with a light in it, two cottages, glass bells over green things. The wardens have kept the light,
// the log and the horse on the hill for a hundred years, and the tune with them: a hymn, the kind a place
// sings without thinking, played on the old harmonium in the tower the same way every evening. Warm, plain,
// a little worn. No band: the harmonium, a piano, a harp, soft strings, and at the end a fiddle and a whistle.
//
// THE HYMN (sing it) is the Watch's own, nobody else's (27 November 2026: it was the downs' tune made plain;
// that one is in notes/music-backup-2026-11-26/watchTheme.downs-hymn.js). It starts at the top and comes
// down, the way the tower's light does: THE LAMP CALL, D B G, three notes down the chord like a lamp shown
// three times, and then a step up out of the bottom, E G, to C. Plain quarter notes, four square lines, each
// ending on a long note the way a hymn does. The second line is the first again and reaches the top E; the
// third climbs by E minor to the high G (the only time it looks up, at the hill); the last is the first, home.
// Nothing in it is borrowed and nothing is clever: it has been played the same for a hundred years.
//
// THE HARMONIUM: three soft reeds (bassoon, clarinet, oboe) slow to speak and a touch out of tune with each
// other, holding the chords; its bellows are the only pulse.
//
// B (the log book): the piano alone goes back over the hymn's first line an octave down, slow, one hand, like
// reading old entries; then, once, the chapter's cell with its flats in (G A B flat D, E flat, D) over E flat:
// the night it burned is in the log too. The harmonium answers with the hymn's last line and it is all right.
// A2 (lamps lit): a fiddle and a whistle sing the hymn together over the harmonium, the
// harp running, soft violins far up.
//
// G major, an E flat chord once in B (the flat sixth). 4/4 at 66 (one step a 16th, 16 to a bar; a bar is
// 3.6 s). The intro plays once (2 bars); then it loops from A, 42 bars, about 2m33s:
//   intro  2  the harmonium's first chord, the harp
//   A     16  THE HYMN on the harmonium's top reed and the piano; the harp from the third line
//   B      8  THE LOG BOOK: the piano alone; the cell with its flats in; the harmonium answers
//   A2    16  LAMPS LIT: fiddle and whistle on the hymn, the harmonium, the harp, violins far up
//   tail   2  the harmonium, round to A

const BAR = 16;
const tune = (text) => melody(text, 4);   // each token a quarter note: 4 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight("Somebody's Still Up", name, section, bars, BAR);

// --- Harmony, a bar each ---
const HYMN_CHORDS = 'G C Em D G C D G Em C G D G C D G';
const B_CHORDS = 'G C Em D Eb Eb D G';

// --- THE HYMN, 16 bars ---
const HYMN = tune(`
  D5 - B4 G4 | E4 G4 C5 - | B4 - G4 E4 | F#4 - - . |
  D5 - B4 G4 | E4 G4 C5 E5 | D5 - A4 B4 | G4 - - . |
  G4 B4 E5 - | E5 D5 C5 - | B4 D5 G5 - | F#5 - D5 . |
  D5 - B4 G4 | E4 G4 C5 - | B4 - A4 - | G4 - - . |
`);
// The alto under it (the harmonium's middle reed takes it in A2): thirds and sixths, moving less.
const ALTO = tune(`
  B4 - G4 D4 | C4 E4 G4 - | G4 - E4 B3 | D4 - - . |
  B4 - G4 D4 | C4 E4 G4 C5 | A4 - F#4 - | D4 - - . |
  E4 G4 B4 - | C5 B4 G4 - | G4 B4 D5 - | D5 - A4 . |
  B4 - G4 D4 | C4 E4 G4 - | G4 - F#4 - | D4 - - . |
`);
// --- THE LOG BOOK (B): the first line low on the piano; the cell with its flats in; the last line ---
const LOG = tune(`
  D4 - B3 G3 | E3 G3 C4 - | B3 - G3 E3 | F#3 - - . |
  G3 A3 Bb3 D4 | Eb4 - - - | D4 - - - | . . . . |
`);
const LAST_LINE = tune(`
  . . . . | . . . . | . . . . | . . . . |
  . . . . | . . . . | B4 - A4 - | G4 - - . |
`);

// --- The harmonium: three reeds holding each chord, letting go just before the next (the bellows) ---
const breathe = (track) => track.map((n, i) => (i % BAR >= BAR - 2 ? '.' : n));
const reeds = (chords) => ({
  reedLow: breathe(sustained(chords, BAR, 0, 3)),
  reedMid: breathe(sustained(chords, BAR, 1, 3)),
  reedTop: breathe(sustained(chords, BAR, 2, 3)),
});
// The harp: root, fifth, tenth, octave, up and back, in 8ths.
const ROLL = [0, '-', 7, '-', 'tenth', '-', 12, '-', 19, '-', 12, '-', 'tenth', '-', 7, '-'];
const roll = (chords) => chordLine(chords, ROLL, 2).map((n) => (typeof n === 'number' && n < 40 ? n + 12 : n));
const ONE = [0, '-', 7, '-', 'tenth', '-', '-', '-', '-', '-', '-', '-', '.', '.', '.', '.'];
const one = (chords) => chordLine(chords, ONE, 3);

export const WATCH_THEME = {
  title: "Somebody's Still Up",
  bpm: 66,
  stepsPerBeat: 4,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.3,

  instruments: {
    // The harmonium: soft reeds, slow to speak, a little out with each other.
    reedLow: { sample: 'bassoon', volume: 0.1, attack: 0.3, release: 0.7, reverb: 0.45, pan: -0.15, muffle: 1500, detune: -6 },
    reedMid: { sample: 'clarinet', volume: 0.075, attack: 0.3, release: 0.7, reverb: 0.45, pan: -0.25, muffle: 2000, detune: 5 },
    reedTop: { sample: 'oboe', volume: 0.04, attack: 0.35, release: 0.7, reverb: 0.45, pan: 0.1, muffle: 2000, detune: -4 },
    reedTune: { sample: 'clarinet', volume: 0.135, attack: 0.12, release: 0.6, reverb: 0.45, pan: -0.05, muffle: 2800, detune: 4, humanize: { time: 0.016, volume: 0.08 } },
    reedAlto: { sample: 'clarinet', volume: 0.07, attack: 0.15, release: 0.6, reverb: 0.45, pan: -0.2, muffle: 2200, detune: -5 },
    // The piano in the bunkhouse; the harp.
    piano: { sample: 'grandPiano', volume: 0.24, ring: true, muffle: 3000, reverb: 0.5, pan: 0.05, humanize: { time: 0.018, volume: 0.12 } },
    pianoLow: { sample: 'grandPiano', volume: 0.3, ring: true, muffle: 2400, reverb: 0.6, pan: 0.05, humanize: { time: 0.02, volume: 0.12 } },
    harp: { sample: 'harp', volume: 0.14, ring: true, reverb: 0.45, pan: 0.25, humanize: { time: 0.01, volume: 0.12 } },
    // A fiddle and a whistle, for the last verse.
    fiddle: { sample: 'soloViolin', volume: 0.16, attack: 0.12, release: 0.8, reverb: 0.55, pan: -0.15, muffle: 4600, humanize: { time: 0.014, volume: 0.1 } },
    whistle: { sample: 'recorder', volume: 0.11, attack: 0.06, release: 0.5, reverb: 0.55, pan: 0.2, humanize: { time: 0.012, volume: 0.1 } },
    violins: { sample: 'violins', volume: 0.045, attack: 1.1, release: 1.6, reverb: 0.7, pan: 0.3, muffle: 2600 },
    violas: { sample: 'violas', volume: 0.06, attack: 1, release: 1.6, reverb: 0.6, pan: -0.2, muffle: 1500 },
    // The tower's lamp glass ticking as it warms.
    glass: { sample: 'glass', volume: 0.04, ring: true, reverb: 0.65, pan: -0.35, humanize: { time: 0.01, volume: 0.25 } },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.05, ring: true, reverb: 0.45, muffle: 1300, humanize: { time: 0.008, volume: 0.2 } },
  },

  sections: {
    intro: fit('intro', {
      ...reeds('G G'),
      harp: [...rest(1), ...one('G')],
    }, 2),

    A: fit('A', {
      reedTune: HYMN,
      piano: [...rest(8), ...HYMN.slice(8 * BAR)],
      ...reeds(HYMN_CHORDS),
      harp: [...one('G C Em D G C D G'), ...roll('Em C G D G C D G')],
      violas: [...rest(8), ...sustained('Em C G D G C D G', BAR, 1, 3)],
    }, 16),

    B: fit('B', {
      pianoLow: LOG,
      reedTune: LAST_LINE,
      reedAlto: [...rest(6), ...ALTO.slice(14 * BAR)],
      reedLow: [...rest(4), ...breathe(sustained('Eb Eb D G', BAR, 0, 3))],
      reedMid: [...rest(6), ...breathe(sustained('D G', BAR, 1, 3))],
      violas: [...rest(4), ...sustained('Eb Eb', BAR, 1, 3), ...rest(2)],
      glass: scatter(8, BAR, [[1, 10, 'D6'], [3, 6, 'B5'], [5, 8, 'Bb5'], [7, 12, 'D6']]),
      harp: [...rest(6), ...one('D G')],
    }, 8),

    A2: fit('A2', {
      fiddle: HYMN,
      whistle: [...rest(4), ...HYMN.slice(4 * BAR, 8 * BAR), ...rest(4), ...HYMN.slice(12 * BAR)],
      reedAlto: ALTO,
      ...reeds(HYMN_CHORDS),
      harp: roll(HYMN_CHORDS),
      violins: sustained(HYMN_CHORDS, BAR, 2, 4),
      violas: sustained(HYMN_CHORDS, BAR, 1, 3),
      drum: [...rest(8), ...repeat(hits('x...............'), 7), ...rest(1)],
    }, 16),

    tail: fit('tail', {
      ...reeds('G G'),
      harp: one('G G'),
      violas: [...held(midi('D4'), 2 * BAR - 2), '.', '.'],
    }, 2),
  },

  order: ['intro', 'A', 'B', 'A2', 'tail'],
  loopFrom: 1,
};
