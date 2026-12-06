import {
  melody, repeat, hits, midi, sustained, rest as restBars, held, chordLine, tight, transpose,
} from './parts/chapter6.js';

// "Up Where It Clears" (draft, 26 November 2026): the song for the High Downs, chapter 6's ninth area. Up out
// of the spoil heaps onto open chalk hills, the first wind, the biggest sky in the chapter, and (since 26
// November) a clear one: the ash blows off up here. A tower on the skyline with a light in it. So this is the
// chapter's biggest tune, and the first one that gets all the way home: a folk air on a fiddle and a whistle,
// over wind. Soft (a harp, plucked basses, a hand drum; no cellos, no brass on top), but it walks.
//
// THE TUNE (sing it) is the chapter's EMBER CELL (parts/chapter6.js: 1 2 b3 5, then the b6 falling to the 5)
// with its two flat notes lifted: D E F# A, then B falling to A. The same shape "Footprints Fill In" grows in
// its last green section, here for a whole song. Four phrases, the way an air goes: the cell and a hang on E;
// the cell again and home; a high phrase from the top F#; and the cell an octave up, home on D. SAVED IN
// DOWNS_TUNE so the Long Mare's fight ("Every Seven Years", longMareTheme.js) and the credits can take it:
// the Mare runs it down in D minor with the flats put back. (The Watch has a hymn of its own.)
//
// B (the dew pond): quieter, B minor, a clarinet in long notes; a C major bar near the end (the flat seventh,
// the one borrowed colour: the red country over the scarp).
// C (the wind gap): the band stops, the wind comes through. A far whistle says the cell; a fiddle answers it
// low with the flats back in (D E F A, B flat, A: the ash is still down there); then the violas climb it from
// G and from A, into the payoff: fiddle and whistle together, a flute far up.
//
// D major, D minor for two bars in C. 6/8 at 63 dotted quarters a minute (one step a 16th, 12 to a bar; a bar
// is 1.9 s). The intro plays once (4 bars); then it loops from A, 66 bars, about 2m06s:
//   intro  4  wind; a drone on D and A; the harp starts rocking
//   A     16  THE TUNE on the fiddle, the harp rocking, a drone
//   A1    16  the whistle takes it, the fiddle a third under; plucked bass, the hand drum
//   B      8  THE DEW POND: B minor, the clarinet; a C major bar
//   C      8  THE WIND GAP: wind, the cell far off, the flats back in, the violas climbing
//   A2    16  THE PAYOFF: fiddle and whistle together, a flute far up, violas a sixth under
//   tail   2  the harp and the drone, round to A

const BAR = 12;
const tune = (text) => melody(text, 2);   // each token an 8th: 6 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Up Where It Clears', name, section, bars, BAR);

// --- Harmony, a bar each ---
export const DOWNS_CHORDS = 'D G D A D G A D Bm G D A D G A D';
const B_CHORDS = 'Bm G D A Bm G C A';
const C_CHORDS = 'D D Dm Dm G G A A';

// --- THE TUNE, 16 bars, one token an 8th ---
export const DOWNS_TUNE = `
  D4 - E4 F#4 - A4 | B4 - - A4 - F#4 | A4 - F#4 E4 - D4 | E4 - - - - . |
  D4 - E4 F#4 - A4 | B4 - - D5 - B4 | A4 - F#4 E4 - - | D4 - - - - . |
  F#5 - E5 D5 - B4 | D5 - - B4 - G4 | A4 - B4 D5 - F#5 | E5 - - - - A4 |
  D5 - E5 F#5 - A5 | B5 - - A5 - F#5 | E5 - F#5 E5 - - | D5 - - - - . |
`;
const TUNE = tune(DOWNS_TUNE);
// A second voice some steps of the D major scale under the tune (2 a third, 5 a sixth).
const SCALE = [0, 2, 4, 5, 7, 9, 11];
const under = (track, degrees) => track.map((n) => {
  if (typeof n !== 'number') return n;
  const rel = n - 62;
  const at = SCALE.indexOf(((rel % 12) + 12) % 12) - degrees;
  return 62 + 12 * (Math.floor(rel / 12) + Math.floor(at / 7)) + SCALE[((at % 7) + 7) % 7];
});

// --- THE DEW POND (B) ---
const POND = tune(`
  B4 - - - - D5 | D5 - - B4 - - | A4 - - - - F#4 | E4 - - - - . |
  B4 - - - - D5 | G5 - - F#5 - D5 | E5 - - - - G5 | E5 - - - - . |
`);
// --- THE WIND GAP (C): the cell far off; the flats back in; the cell from G and from A ---
const FAR = tune(`
  D5 - E5 F#5 - A5 | B5 - - A5 - - | . . . . . . | . . . . . . |
  . . . . . . | . . . . . . | . . . . . . | . . . . . . |
`);
const FLATS = tune(`
  . . . . . . | . . . . . . | D4 - E4 F4 - A4 | Bb4 - - A4 - - |
  . . . . . . | . . . . . . | . . . . . . | . . . . . . |
`);
const CLIMB = tune(`
  . . . . . . | . . . . . . | . . . . . . | . . . . . . |
  G4 - A4 B4 - D5 | E5 - - D5 - - | A4 - B4 C#5 - E5 | F#5 - - E5 - - |
`);

// --- The harp rocking (root, fifth, tenth, octave, tenth, fifth), the plucked bass, the hand drum ---
const ROCK = [0, '-', 7, '-', 'tenth', '-', 12, '-', 'tenth', '-', 7, '-'];
const rock = (chords) => chordLine(chords, ROCK, 2).map((n) => (typeof n === 'number' && n < 40 ? n + 12 : n));
const ONE = [0, '-', '-', '-', '-', '-', 7, '-', '-', '-', '.', '.'];
const one = (chords) => chordLine(chords, ONE, 3);
const BASS = [0, '.', '.', '.', '.', '.', 7, '.', '.', '.', 0, '.'];
const bass = (chords) => chordLine(chords, BASS, 2).map((n) => (typeof n === 'number' && n < 38 ? n + 12 : n));
const DRUM = 'x...x.x...x.';
const DRUM_SOFT = 'x.....x.....';
const drone = (bars) => [...held(midi('D3'), bars * BAR - 2), '.', '.'];
const droneFifth = (bars) => [...held(midi('A3'), bars * BAR - 2), '.', '.'];
// Wind: gusts (windGust 60-67, small to big) on the first step of the bars named.
const gusts = (bars, at) => {
  const out = rest(bars);
  for (const [bar, note] of at) out[bar * BAR] = note;
  return out;
};

export const DOWNS_THEME = {
  title: 'Up Where It Clears',
  bpm: 63,
  stepsPerBeat: 6,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.4,

  instruments: {
    fiddle: { sample: 'soloViolin', volume: 0.2, attack: 0.07, release: 0.6, reverb: 0.5, pan: -0.15, muffle: 5200, humanize: { time: 0.014, volume: 0.1 } },
    fiddleLow: { sample: 'soloViolin', volume: 0.11, attack: 0.09, release: 0.6, reverb: 0.5, pan: -0.25, muffle: 3600, humanize: { time: 0.014, volume: 0.1 } },
    whistle: { sample: 'recorder', volume: 0.145, attack: 0.04, release: 0.4, reverb: 0.55, pan: 0.2, humanize: { time: 0.012, volume: 0.1 } },
    farWhistle: { sample: 'ocarina', volume: 0.1, attack: 0.05, release: 0.6, reverb: 0.8, pan: 0.35, echo: { time: 0.5, feedback: 0.3, mix: 0.25 } },
    clarinet: { sample: 'clarinet', volume: 0.18, attack: 0.08, release: 0.7, reverb: 0.55, pan: -0.05, humanize: { time: 0.012, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.16, ring: true, reverb: 0.5, pan: -0.2, humanize: { time: 0.01, volume: 0.12 } },
    bass: { sample: 'bassPizz', volume: 0.16, ring: true, reverb: 0.35, pan: 0.05, humanize: { time: 0.01, volume: 0.12 } },
    drone: { sample: 'violas', volume: 0.05, attack: 1.2, release: 1.6, reverb: 0.6, pan: -0.25, muffle: 1400 },
    droneFifth: { sample: 'violas', volume: 0.04, attack: 1.2, release: 1.6, reverb: 0.6, pan: 0.2, muffle: 1600 },
    violas: { sample: 'violas', volume: 0.08, attack: 0.25, release: 1.1, reverb: 0.6, pan: -0.1, muffle: 2400 },
    violasPad: { sample: 'violas', volume: 0.06, attack: 0.9, release: 1.5, reverb: 0.6, pan: -0.2, muffle: 1600 },
    violins: { sample: 'violins', volume: 0.05, attack: 0.9, release: 1.5, reverb: 0.7, pan: 0.3, muffle: 2600 },
    flute: { sample: 'flute', volume: 0.07, attack: 0.08, release: 0.7, reverb: 0.7, pan: 0.3, humanize: { time: 0.012, volume: 0.1 } },
    horns: { sample: 'hornsSoft', volume: 0.05, attack: 0.9, release: 1.4, reverb: 0.65, pan: -0.25, muffle: 1300 },
    wind: { sample: 'windGust', volume: 0.09, ring: true, reverb: 0.6, pan: 0.25, muffle: 2200 },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.07, ring: true, reverb: 0.4, muffle: 1500, humanize: { time: 0.008, volume: 0.25 } },
  },

  sections: {
    intro: fit('intro', {
      wind: gusts(4, [[0, 63], [2, 61]]),
      drone: drone(4),
      droneFifth: [...rest(1), ...droneFifth(3)],
      harp: [...rest(2), ...rock('D D')],
    }, 4),

    A: fit('A', {
      fiddle: TUNE,
      harp: rock(DOWNS_CHORDS),
      drone: [...drone(8), ...rest(8)],
      violasPad: [...rest(8), ...sustained('Bm G D A D G A D', BAR, 1, 3)],
      wind: gusts(16, [[7, 60], [15, 61]]),
    }, 16),

    A1: fit('A1', {
      whistle: TUNE,
      fiddleLow: under(TUNE, 2),
      harp: rock(DOWNS_CHORDS),
      bass: bass(DOWNS_CHORDS),
      violasPad: sustained(DOWNS_CHORDS, BAR, 1, 3),
      drum: [...repeat(hits(DRUM_SOFT), 8), ...repeat(hits(DRUM), 8)],
    }, 16),

    B: fit('B', {
      clarinet: POND,
      harp: rock(B_CHORDS),
      violasPad: sustained(B_CHORDS, BAR, 1, 3),
      violins: sustained(B_CHORDS, BAR, 2, 4),
      bass: chordLine(B_CHORDS, [0, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.'], 2).map((n) => (typeof n === 'number' && n < 38 ? n + 12 : n)),
    }, 8),

    C: fit('C', {
      farWhistle: FAR,
      fiddleLow: FLATS,
      violas: CLIMB,
      harp: one(C_CHORDS),
      wind: gusts(8, [[0, 65], [2, 62], [4, 64], [6, 66]]),
      droneFifth: droneFifth(8),
      horns: [...rest(4), ...sustained('G G A A', BAR, 0, 2)],
      drum: [...rest(6), ...repeat(hits(DRUM_SOFT), 2)],
    }, 8),

    A2: fit('A2', {
      fiddle: TUNE,
      whistle: TUNE,
      flute: transpose(TUNE, 12),
      violins: sustained(DOWNS_CHORDS, BAR, 2, 4),
      violas: under(TUNE, 5),
      harp: rock(DOWNS_CHORDS),
      bass: bass(DOWNS_CHORDS),
      violasPad: sustained(DOWNS_CHORDS, BAR, 1, 3),
      horns: sustained(DOWNS_CHORDS, BAR, 0, 2),
      drum: repeat(hits(DRUM), 16),
    }, 16),

    tail: fit('tail', {
      harp: rock('D A'),
      drone: drone(2),
      droneFifth: droneFifth(2),
      wind: gusts(2, [[0, 61]]),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
