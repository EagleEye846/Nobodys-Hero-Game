import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, under,
} from './parts/chapter7.js';

// "Hammers Before Breakfast" (draft, 27 November 2026): Whitewall by day, chapter 7's second area theme. The
// white castle town on its moat: the smiths' street, the market street, the canal, washing on every line and
// somebody's hammer going since first light. Busy and pleased with itself. Still an area song: soft (plucked
// strings, a clarinet, a harp; no cellos, no brass on top, no drum kit), but it bustles.
//
// THE HAMMERS are the rhythm, the way two smiths work one blade: the small hammer says where (tink, tink),
// the big one answers (TONK) on beats two and four, and that answer is the song's back beat. Both are the
// real anvil recording, one small and bright, one low and soft. They start the song alone.
//
// THE TUNE (sing it) is the chapter's PETAL CELL (parts/chapter7.js: 6 5 3 2, then 1, late), HAMMERED: the
// first and third notes struck twice. In G: E E D B B A, a gap, G. Then a climb back up, the way the valley's
// tune goes ("Everything's in Flower", petalRoadTheme.js), but square and quick: a town's version of a
// country tune. Its seventh bar is the cell from B (B B A G G E, a gap, D). It stays on the five notes G A B
// D E. SAVED IN WHITEWALL_TUNE so the festival night and its fights can take it.
//
// The plucked strings: no koto or shamisen recording in the set yet, so they are the harp played dry with a
// plucked violin on every note (`koto`, `pick`), and the tune's first statement is doubled on plucked
// violins for the snap of a plectrum. Swap in real recordings in one line each when there are some.
//
// B (the smiths' street): the hammers come forward and soft violins sing long over them: C G Am Em, and an
// A major bar near the end (the one borrowed colour: the sun coming over the wall).
// C (the white castle): the hammers stop. The cell, broad, in half notes on soft horns and violas: the
// castle over the roofs. Then the street starts up again, one hammer at a time.
// A2 (the payoff): clarinet and flute an octave apart, bells on the cell, everybody.
//
// G major. 4/4 at 116 (one step a 16th, 16 to a bar; a bar is 2.07 s). The intro plays once (4 bars); then
// it loops from A, 50 bars, about 1m43s:
//   intro  4  THE HAMMERS alone; the plucked strings join
//   A      8  THE TUNE on a clarinet and plucked violins; hammers, plucked bass
//   A1     8  a flute takes it an octave up, the clarinet a sixth under; the market bustle (plucked 16ths)
//   B      8  THE SMITHS' STREET: soft violins, long; the hammers forward
//   A1     8  the tune
//   C      8  THE WHITE CASTLE: the hammers stop; the cell broad; the street starts again
//   A2     8  THE PAYOFF: clarinet, flute, bells on the cell
//   tail   2  hammers and plucked strings, round to A

const BAR = 16;
const HALF = 8;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar ('E5/E5' is two 16ths)
const riff = (text) => melody(text, 1);   // each token a 16th
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Hammers Before Breakfast', name, section, bars, BAR);

// --- Harmony: A in half bars, B and C a bar each ---
export const WHITEWALL_CHORDS = 'G G Em Em C C D D G G Em Em C D G G';
const B_CHORDS = 'C G Am Em C G A D';
const C_CHORDS = 'Em C G D Em C D D';

// --- THE TUNE, 8 bars, one token an 8th. Bars 1 and 3 are the cell, hammered; bar 7 the cell from B. ---
export const WHITEWALL_CELL = 'E5/E5 D5 B4/B4 A4 . G4 - .';
export const WHITEWALL_TUNE = `
  ${WHITEWALL_CELL} | . G4 A4 B4 D5 - B4 - | ${WHITEWALL_CELL} | . A4 B4 D5 E5 - D5 E5 |
  G5 - E5 D5 - B4 D5 - | E5 - D5 B4 - A4 G4 - | B4/B4 A4 G4/G4 E4 . D4 - . | G4 - - . D5/E5 G5 . . |
`;
const TUNE = tune(WHITEWALL_TUNE);

// --- THE SMITHS' STREET (B) ---
const STREET = tune(`
  E5 - - - G5 - - E5 | D5 - - - B4 - - D5 | E5 - - - A5 - - G5 | G5 - - E5 - - - . |
  E5 - - - G5 - - C6 | B5 - - - G5 - - D5 | E5 - - C#5 E5 - A5 - | F#5 - - - A5 - - - |
`);

// --- THE WHITE CASTLE (C): the cell in half notes, the last one late; then the street starts again ---
const CASTLE = tune(`
  E5 - - - D5 - - - | B4 - - - A4 - - - | . . . . G4 - - - | - - - - . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
`);
const AGAIN = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . G4 A4 B4 - D5 - | E5 - - - D5 - E5 - | F#5 - - - A5 - - - | - - - - . . B4 D5 |
`);

// --- The plucked strings: off-beat chords (the tenth, then the fifth above it), and the market bustle ---
const CHICK = ['.', '.', 'tenth', '.', '.', '.', 19, '.'];
const chick = (chords) => chordLine(chords, CHICK, 3);
const whole = (chords) => chords.split(/\s+/).flatMap((c) => [c, c]).join(' ');   // bar chords as half bars
const BUSTLE = riff('G4 B4 D5 B4 E5 B4 D5 B4 G4 B4 D5 B4 A4 B4 D5 B4');
const bustle = (bars) => repeat(BUSTLE, bars);

// --- The bass (bouncing 8ths: root, root, fifth, root), the harp, the hammers, the drums ---
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const BOUNCE = [0, '.', 0, '.', 7, '.', 0, '.'];
const bass = (chords) => chordLine(chords, BOUNCE, 2).map(up(38));
const STEP = [0, '.', '.', '.', 7, '.', '.', '.'];
const stepBass = (chords) => chordLine(chords, STEP, 2).map(up(38));
const FLOW = [0, '-', 7, '-', 'tenth', '-', 12, '-', 'tenth', '-', 7, '-', 'tenth', '-', 7, '-'];
const flow = (chords) => chordLine(chords, FLOW, 2).map(up(41));
const HALVES = [0, '-', '-', '-', '-', '-', '-', '-', 7, '-', '-', '-', '-', '-', '-', '-'];
const SMALL = 'x.x...x.x.x...xx';       // the small hammer: tink, tink
const SMALL_PLAIN = 'x.x.....x.x.....';
const BIG = '....x.......x...';         // the big hammer: beats two and four
const SHAKE = 'x.xxx.xxx.xxx.xx';
const DRUM = 'x.........x.....';
const DRUM_FULL = 'x.....x...x.....';
// Bells on the cell where the tune says it (bars 1, 3 and 7), an octave up.
const CELL_BELLS = transpose(tune(`
  E5 D5 B4 A4 . G4 - . | . . . . . . . . | E5 D5 B4 A4 . G4 - . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | B5 A5 G5 E5 . D5 - . | . . . . . . . . |
`), 12);

export const WHITEWALL_THEME = {
  title: 'Hammers Before Breakfast',
  bpm: 116,
  stepsPerBeat: 4,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.4,

  instruments: {
    clarinet: { sample: 'clarinet', volume: 0.17, attack: 0.03, release: 0.3, reverb: 0.45, pan: -0.1, humanize: { time: 0.01, volume: 0.1 } },
    clarinetLow: { sample: 'clarinet', volume: 0.09, attack: 0.04, release: 0.3, reverb: 0.45, pan: -0.25, humanize: { time: 0.01, volume: 0.1 } },
    flute: { sample: 'flute', volume: 0.13, attack: 0.04, release: 0.4, reverb: 0.55, pan: 0.15, muffle: 6000, humanize: { time: 0.012, volume: 0.1 } },
    lead: { sample: 'violinsPizz', volume: 0.08, ring: true, reverb: 0.3, pan: 0.1, humanize: { time: 0.008, volume: 0.12 } },
    koto: { sample: 'harp', volume: 0.11, ring: true, reverb: 0.3, pan: -0.3, humanize: { time: 0.008, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.05, ring: true, reverb: 0.25, pan: -0.3, humanize: { time: 0.008, volume: 0.15 } },
    bustle: { sample: 'violinsPizz', volume: 0.035, ring: true, reverb: 0.4, pan: 0.35, humanize: { time: 0.008, volume: 0.25 } },
    harp: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.5, pan: 0.2, humanize: { time: 0.01, volume: 0.12 } },
    bass: { sample: 'bassPizz', volume: 0.14, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.008, volume: 0.12 } },
    violins: { sample: 'violins', volume: 0.1, attack: 0.25, release: 1, reverb: 0.65, pan: 0.2, muffle: 3200, humanize: { time: 0.012, volume: 0.08 } },
    violas: { sample: 'violas', volume: 0.055, attack: 0.8, release: 1.4, reverb: 0.6, pan: -0.15, muffle: 1800 },
    violasTune: { sample: 'violas', volume: 0.1, attack: 0.3, release: 1.2, reverb: 0.65, pan: -0.1, muffle: 2400 },
    violinsPad: { sample: 'violins', volume: 0.045, attack: 0.9, release: 1.5, reverb: 0.7, pan: 0.3, muffle: 2600 },
    horns: { sample: 'hornsSoft', volume: 0.06, attack: 0.5, release: 1.4, reverb: 0.65, pan: -0.2, muffle: 1500 },
    bells: { sample: 'glock', volume: 0.04, ring: true, reverb: 0.6, pan: 0.3, echo: { time: 0.39, feedback: 0.2, mix: 0.18 } },
    small: { sample: 'anvil', drum: 'sample', volume: 0.022, ring: true, reverb: 0.35, pan: 0.3, humanize: { time: 0.008, volume: 0.3 } },
    big: { sample: 'anvil', drum: 'sample', volume: 0.05, ring: true, reverb: 0.45, pan: -0.3, muffle: 1800, humanize: { time: 0.008, volume: 0.15 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.025, ring: true, reverb: 0.3, pan: 0.25, humanize: { time: 0.006, volume: 0.35 } },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.075, ring: true, reverb: 0.4, muffle: 1600, humanize: { time: 0.008, volume: 0.25 } },
  },

  sections: {
    intro: fit('intro', {
      small: [...hits(SMALL_PLAIN), ...repeat(hits(SMALL), 3)],
      big: [...rest(1), ...repeat(hits(BIG), 3)],
      koto: [...rest(2), ...chick('G G Em Em')],
      pick: [...rest(2), ...chick('G G Em Em')],
      bass: [...rest(2), ...stepBass('G G Em D')],
    }, 4),

    A: fit('A', {
      clarinet: TUNE,
      lead: TUNE,
      koto: chick(WHITEWALL_CHORDS),
      pick: chick(WHITEWALL_CHORDS),
      bass: bass(WHITEWALL_CHORDS),
      small: repeat(hits(SMALL), 8),
      big: repeat(hits(BIG), 8),
    }, 8),

    A1: fit('A1', {
      flute: transpose(TUNE, 12),
      clarinetLow: under(TUNE, 5, 'G4'),
      bustle: bustle(8),
      koto: chick(WHITEWALL_CHORDS),
      pick: chick(WHITEWALL_CHORDS),
      bass: bass(WHITEWALL_CHORDS),
      violas: sustained(WHITEWALL_CHORDS, HALF, 1, 3),
      small: repeat(hits(SMALL), 8),
      big: repeat(hits(BIG), 8),
      shaker: repeat(hits(SHAKE), 8),
      drum: repeat(hits(DRUM), 8),
    }, 8),

    B: fit('B', {
      violins: STREET,
      harp: flow(B_CHORDS),
      bass: stepBass(whole(B_CHORDS)),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      koto: chick(whole(B_CHORDS)),
      small: repeat(hits(SMALL), 8),
      big: repeat(hits(BIG), 8),
      drum: repeat(hits(DRUM), 8),
    }, 8),

    C: fit('C', {
      horns: transpose(CASTLE, -12),
      violasTune: CASTLE,
      clarinet: AGAIN,
      harp: chordLine(C_CHORDS, HALVES, 3),
      violinsPad: sustained(C_CHORDS, BAR, 2, 4),
      violas: sustained(C_CHORDS, BAR, 1, 3),
      bass: [...chordLine('Em C G D', [0, ...Array(15).fill('.')], 2).map(up(38)), ...stepBass(whole('Em C D D'))],
      small: [...rest(4), ...hits(SMALL_PLAIN), ...repeat(hits(SMALL), 3)],
      big: [...rest(6), ...repeat(hits(BIG), 2)],
      bustle: [...rest(6), ...bustle(2)],
      drum: [...rest(6), ...repeat(hits(DRUM_FULL), 2)],
    }, 8),

    A2: fit('A2', {
      clarinet: TUNE,
      flute: transpose(TUNE, 12),
      lead: TUNE,
      bells: CELL_BELLS,
      bustle: bustle(8),
      koto: chick(WHITEWALL_CHORDS),
      pick: chick(WHITEWALL_CHORDS),
      harp: flow('G Em C D G Em C G'),
      bass: bass(WHITEWALL_CHORDS),
      violas: sustained(WHITEWALL_CHORDS, HALF, 1, 3),
      violinsPad: sustained(WHITEWALL_CHORDS, HALF, 2, 4),
      small: repeat(hits(SMALL), 8),
      big: repeat(hits(BIG), 8),
      shaker: repeat(hits(SHAKE), 8),
      drum: repeat(hits(DRUM_FULL), 8),
    }, 8),

    tail: fit('tail', {
      small: repeat(hits(SMALL), 2),
      big: repeat(hits(BIG), 2),
      koto: chick('G G Em D'),
      pick: chick('G G Em D'),
      bass: stepBass('G G Em D'),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'A1', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
