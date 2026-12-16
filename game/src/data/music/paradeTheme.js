import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, under, fills, scatter,
} from './parts/chapter7.js';
import { FESTIVAL_TUNE } from './festivalNightTheme.js';
import { PETAL_TUNE, PETAL_CHORDS } from './petalRoadTheme.js';

// "Last Year's Floats" (draft, 27 November 2026): the parade. The floats come out of the castle storehouse
// from under their dust sheets and go through the town to the castle approach, and you walk in it. A march:
// slow, proud and a little too pleased with itself, the way a small town's one big procession is. The
// town's band (a clarinet, flutes, a soft trumpet, soft horns, a tuba going oom, the plucked strings going
// pah), and the lead float's big drum under all of it. Not wired into any room yet: chapter 7 is plan first.
//
// THE TUNE is the festival's ("Everybody's Out", festivalNightTheme.js), the same notes at half the speed
// and down a step into G, the town's own key. At that pace its tumbling first bar is the chapter's PETAL
// CELL plain again (parts/chapter7.js: 6 5 3 2, then 1, late): E D B A, a gap, G, and the two knocks after
// it are the big drum's. Sixteen bars where the festival has eight.
//
// THE TRIO (as a march has): down into C, the drums drop to a tap, and the valley's tune ("Everything's in
// Flower", petalRoadTheme.js) goes by on a clarinet, then on a flute with bells: everyone you've met on the
// road is in the parade. It is at its own speed here: the valley walks at 104 too.
//
// THE DRUM BREAK: four bars of the big drum and the side drum alone, the way a parade sounds when the band
// stops to turn a corner; the horns call the cell, and round it comes.
//
// G major (the trio in C). 4/4 at 104 (one step a 16th, 16 to a bar; a bar is 2.3 s). The intro plays once
// (4 bars); then it loops from A, 52 bars, about 2m00s:
//   intro   4  THE BIG DRUM alone; the side drum; the horns call the cell
//   A      16  THE TUNE, slow: clarinet and a soft trumpet; tuba, plucked strings, the drums
//   trio   16  THE VALLEY'S TUNE in C: a clarinet, then a flute and bells; the drums at a tap
//   break   4  the drums alone; the horns call the cell
//   A2     16  THE TUNE, everybody: flutes on top, soft violins, a high flute answering in the gaps, cymbals

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th
const slow = (text) => melody(text, 4);   // each token a quarter: the festival tune at half speed
const riff = (text) => melody(text, 1);   // each token a 16th
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight("Last Year's Floats", name, section, bars, BAR);

// --- Harmony, a bar each ---
export const PARADE_CHORDS = 'G G C C G G D D Em Em C C G D G G';
const TRIO_ONCE = PETAL_CHORDS.split(' ').map((c) => ({ D: 'C', G: 'F', A: 'G', Bm: 'Am' }[c])).join(' ');   // C F C G Am F G C
const TRIO_CHORDS = `${TRIO_ONCE} ${TRIO_ONCE}`;

// --- THE TUNE: the festival's, at half speed, in G (16 bars) ---
const MARCH = transpose(slow(FESTIVAL_TUNE), -2);

// --- THE TRIO: the valley's tune in C (8 bars), twice ---
const VALLEY = transpose(tune(PETAL_TUNE), -2);

// --- The horns' call: the cell, plain, and the two knocks ---
const CALL = tune('E4 D4 B3 A3 . G3 - - | - - . . D4 - D4 .');

// --- The high flute answering in the gaps the slow tune leaves: the cell at the festival's speed ---
const ANSWERS = (() => {
  const out = rest(16);
  const put = (bar, text) => riff(text).forEach((n, i) => { out[bar * BAR + 8 + i] = n; });
  put(3, 'E6 D6 B5 A5 . G5 - -');
  put(7, 'B6 A6 G6 E6 . D6 - -');
  put(11, 'E6 D6 B5 A5 . G5 - -');
  put(15, 'D6 E6 G6 A6 B6 D7 . .');
  return out;
})();

// --- Oom (the tuba and a plucked bass: the root, then the fifth below) and pah (the plucked strings) ---
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const OOM = [0, '-', '-', '.', '.', '.', '.', '.', -5, '-', '-', '.', '.', '.', '.', '.'];
const oom = (chords) => chordLine(chords, OOM, 2).map(up(36));
const PAH_LOW = ['.', '.', '.', '.', 'tenth', '.', '.', '.', '.', '.', '.', '.', 'tenth', '.', '.', '.'];
const PAH_HIGH = ['.', '.', '.', '.', 19, '.', '.', '.', '.', '.', '.', '.', 19, '.', '.', '.'];
const pahLow = (chords) => chordLine(chords, PAH_LOW, 2);
const pahHigh = (chords) => chordLine(chords, PAH_HIGH, 2);

// --- The drums ---
const FLOAT = hits('x.......x.......');            // the float's big drum
const FLOAT_TURN = hits('x.......x...x...');
const SIDE = hits('x...x.xxx...x.xx');             // the side drum
const SIDE_TURN = hits('x...x.xxx.xxxxxx');
const TAP = hits('....x.......x.x.');              // the trio: a tap on the rim
const float = (bars) => fills(FLOAT, FLOAT_TURN, bars, 4);
const side = (bars) => fills(SIDE, SIDE_TURN, bars, 4);
// Bells on the valley's cell (bars 1, 3 and 7 of its tune), the second time through the trio.
const TRIO_BELLS = [...rest(8), ...transpose(tune(`
  A5 G5 E5 D5 . C5 - - | . . . . . . . . | A5 G5 E5 D5 . C5 - - | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | E5 D5 C5 A4 . G4 - - | . . . . . . . . |
`), 12)];

export const PARADE_THEME = {
  title: "Last Year's Floats",
  bpm: 104,
  stepsPerBeat: 4,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.4,

  instruments: {
    clarinet: { sample: 'clarinet', volume: 0.17, attack: 0.03, release: 0.3, reverb: 0.45, pan: -0.1, humanize: { time: 0.01, volume: 0.1 } },
    clarinetLow: { sample: 'clarinet', volume: 0.08, attack: 0.04, release: 0.3, reverb: 0.45, pan: -0.25, humanize: { time: 0.01, volume: 0.1 } },
    trumpet: { sample: 'trumpet', volume: 0.07, attack: 0.02, release: 0.25, reverb: 0.5, pan: 0.15, muffle: 2400, humanize: { time: 0.008, volume: 0.08 } },
    flute: { sample: 'flute', volume: 0.14, attack: 0.03, release: 0.35, reverb: 0.5, pan: 0.15, humanize: { time: 0.012, volume: 0.1 } },
    fluteHigh: { sample: 'piccolo', volume: 0.05, attack: 0.02, release: 0.2, reverb: 0.5, pan: 0.3, humanize: { time: 0.01, volume: 0.1 } },
    violins: { sample: 'violins', volume: 0.08, attack: 0.1, release: 0.6, reverb: 0.6, pan: 0.25, muffle: 3400, humanize: { time: 0.012, volume: 0.08 } },
    horns: { sample: 'hornsSoft', volume: 0.1, attack: 0.08, release: 0.6, reverb: 0.6, pan: -0.2, muffle: 1800 },
    hornsPad: { sample: 'hornsSoft', volume: 0.05, attack: 0.4, release: 1.2, reverb: 0.6, pan: -0.2, muffle: 1400 },
    violas: { sample: 'violas', volume: 0.05, attack: 0.6, release: 1.2, reverb: 0.6, pan: -0.15, muffle: 1800 },
    tuba: { sample: 'tuba', volume: 0.1, attack: 0.02, release: 0.2, reverb: 0.3, pan: 0.05, muffle: 900, humanize: { time: 0.008, volume: 0.1 } },
    bass: { sample: 'bassPizz', volume: 0.13, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.008, volume: 0.12 } },
    koto: { sample: 'harp', volume: 0.1, ring: true, reverb: 0.3, pan: -0.3, humanize: { time: 0.008, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.055, ring: true, reverb: 0.25, pan: 0.3, humanize: { time: 0.008, volume: 0.15 } },
    bells: { sample: 'glock', volume: 0.04, ring: true, reverb: 0.6, pan: 0.3, echo: { time: 0.43, feedback: 0.2, mix: 0.18 } },
    float: { sample: 'concertBassDrum', drum: 'sample', volume: 0.16, ring: true, reverb: 0.4, humanize: { time: 0.008, volume: 0.12 } },
    floatSkin: { sample: 'tom', drum: 'sample', volume: 0.07, ring: true, reverb: 0.4, muffle: 1200, humanize: { time: 0.008, volume: 0.15 } },
    side: { sample: 'snareSoft', drum: 'sample', volume: 0.05, ring: true, reverb: 0.35, pan: 0.15, humanize: { time: 0.005, volume: 0.3 } },
    cymbal: { sample: 'crash', drum: 'sample', volume: 0.04, ring: true, reverb: 0.5, pan: -0.1, muffle: 6000 },
  },

  sections: {
    intro: fit('intro', {
      float: [...repeat(FLOAT, 3), ...FLOAT_TURN],
      floatSkin: [...repeat(FLOAT, 3), ...FLOAT_TURN],
      side: [...rest(1), ...SIDE, ...SIDE, ...SIDE_TURN],
      horns: [...rest(2), ...CALL],
    }, 4),

    A: fit('A', {
      clarinet: MARCH,
      trumpet: MARCH,
      tuba: oom(PARADE_CHORDS),
      bass: oom(PARADE_CHORDS),
      koto: pahLow(PARADE_CHORDS),
      pick: pahHigh(PARADE_CHORDS),
      hornsPad: sustained(PARADE_CHORDS, BAR, 2, 2),
      float: float(16),
      floatSkin: float(16),
      side: side(16),
    }, 16),

    trio: fit('trio', {
      clarinet: [...VALLEY, ...rest(8)],
      flute: [...rest(8), ...transpose(VALLEY, 12)],
      clarinetLow: [...rest(8), ...under(VALLEY, 5, 'C5')],
      bells: TRIO_BELLS,
      bass: oom(TRIO_CHORDS),
      koto: pahLow(TRIO_CHORDS),
      pick: pahHigh(TRIO_CHORDS),
      violas: sustained(TRIO_CHORDS, BAR, 1, 3),
      side: [...repeat(TAP, 15), ...SIDE_TURN],
      float: [...rest(8), ...repeat(hits('x...............'), 8)],
    }, 16),

    break: fit('break', {
      float: [...repeat(FLOAT, 3), ...FLOAT_TURN],
      floatSkin: [...repeat(FLOAT, 3), ...FLOAT_TURN],
      side: [...repeat(SIDE, 3), ...SIDE_TURN],
      horns: [...rest(2), ...CALL],
      tuba: [...rest(2), ...oom('G D')],
    }, 4),

    A2: fit('A2', {
      clarinet: MARCH,
      trumpet: MARCH,
      flute: transpose(MARCH, 12),
      violins: MARCH,
      clarinetLow: under(MARCH, 5, 'G4'),
      fluteHigh: ANSWERS,
      tuba: oom(PARADE_CHORDS),
      bass: oom(PARADE_CHORDS),
      koto: pahLow(PARADE_CHORDS),
      pick: pahHigh(PARADE_CHORDS),
      hornsPad: sustained(PARADE_CHORDS, BAR, 2, 2),
      violas: sustained(PARADE_CHORDS, BAR, 1, 3),
      float: float(16),
      floatSkin: float(16),
      side: side(16),
      cymbal: scatter(16, BAR, [[0, 0, 'C4'], [8, 0, 'C4']]).map((n) => (typeof n === 'number' ? 'x' : n)),
    }, 16),
  },

  order: ['intro', 'A', 'trio', 'break', 'A2'],
  loopFrom: 1,
};
