import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight,
} from './parts/chapter6.js';

// "White Water" (draft, 24 November 2026): the short fast cue for the Gorge Run on the Ashwater (rv_gorge_run),
// the sail raft's finale. The slow river of "Grey Water" (ashwaterTheme.js) squeezed into a gorge and turned
// white: the same tune and the same harmony, twice the speed, driving. Spiccato strings sawing in 16ths for the
// water, frame drum and toms pushing, pizzicato basses, the tune on flute and piccolo over it. Exciting, never a
// boss song: no brass, no big hits, and short.
//
// THE TUNE: "Grey Water"'s ember cell in D minor, D E F A, and B flat down to A, now in 8ths and quarters
// over a 4/4 at 152, landing on A every time.
//
// D minor. 4/4 at 152 (a bar about 1.6 s). Intro once, then a loop of 16 bars, about 25 s:
//   intro  2  the strings sawing alone, a tom roll in
//   A      8  THE TUNE on the flute over the drums and the sawing strings
//   B      8  THE TUNE again an octave up on the piccolo, with the violins doubling; up to A

const BAR = 16;
const tune = (text) => melody(text, 2);
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('White Water', name, section, bars, BAR);
const up = (steps, semitones) => steps.map((n) => (typeof n === 'number' ? n + semitones : n));

const CHORDS = 'Dm Bb F C Dm Bb Gm A';

const TUNE = tune(`
  D5 - E5 F5 - - A5 - | Bb5 - - - A5 - - - | G5 - F5 E5 - - F5 - | D5 - - - D5 E5 F5 G5 |
  D5 - E5 F5 - - A5 - | C6 - - Bb5 - A5 - - | G5 - Bb5 A5 - - G5 - | A5 - - - - - . . |
`);

// The water: 16ths sawing on the chord (root, fifth, octave, fifth...), the bass on the beats.
const SAW = [0, 7, 12, 7, 0, 7, 12, 7, 0, 7, 12, 7, 0, 7, 12, 7];
const saw = (chords) => chordLine(chords, SAW, 3);
const BASS = [0, '.', '.', 0, '.', '.', 0, '.', 0, '.', '.', 0, '.', '.', 12, '.'];
const bass = (chords) => chordLine(chords, BASS, 2);

const DRUM = hits('x.....x...x.....');
const TOMS = hits('....x.......x.x.');
const TAPS = hits('..x...x...x...xx');

export const ASHWATER_GORGE_THEME = {
  title: 'White Water',
  bpm: 152,
  stepsPerBeat: 4,
  // A short cue, a touch louder than the area song.
  volume: 1.4,

  instruments: {
    flute: { sample: 'flute', volume: 0.16, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.1 } },
    piccolo: { sample: 'piccolo', volume: 0.1, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.25, humanize: { time: 0.006, volume: 0.1 } },
    violins: { sample: 'violinsSpic', volume: 0.14, release: 0.06, reverb: 0.3, pan: 0.3, humanize: { time: 0.004, volume: 0.15 } },
    saw: { sample: 'violinsSpic', volume: 0.12, release: 0.05, reverb: 0.25, pan: -0.2, humanize: { time: 0.004, volume: 0.2 } },
    bass: { sample: 'bassSpic', volume: 0.3, release: 0.06, reverb: 0.2, humanize: { time: 0.004, volume: 0.15 } },
    violas: { sample: 'violas', volume: 0.06, attack: 0.5, release: 1, reverb: 0.5, pan: -0.25, muffle: 1600 },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.32, ring: true, reverb: 0.25, humanize: { time: 0.004, volume: 0.15 } },
    toms: { sample: 'tom', drum: 'sample', volume: 0.24, ring: true, reverb: 0.3, pan: -0.15, humanize: { time: 0.004, volume: 0.2 } },
    taps: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.12, ring: true, reverb: 0.2, pan: 0.25, humanize: { time: 0.004, volume: 0.3 } },
    wind: { sample: 'cymbalSwell', volume: 0.07, release: 0.6, reverb: 0.6, pan: 0.2, muffle: 1600 },
  },

  sections: {
    intro: fit('intro', {
      saw: saw('Dm Dm'),
      toms: [...rest(1), ...hits('........x.x.xxxx')],
      wind: [60, ...rest(2).slice(1)],
    }, 2),

    A: fit('A', {
      flute: TUNE,
      saw: saw(CHORDS),
      bass: bass(CHORDS),
      violas: sustained(CHORDS, BAR, 1, 3),
      drum: repeat(DRUM, 8),
      toms: repeat(TOMS, 8),
      taps: [...rest(4), ...repeat(TAPS, 4)],
    }, 8),

    B: fit('B', {
      piccolo: TUNE,
      flute: up(TUNE, -12),
      violins: up(TUNE, -12),
      saw: saw(CHORDS),
      bass: bass(CHORDS),
      violas: sustained(CHORDS, BAR, 1, 3),
      drum: repeat(DRUM, 8),
      toms: repeat(TOMS, 8),
      taps: repeat(TAPS, 8),
      wind: [...rest(7), 60, ...rest(1).slice(1)],
    }, 8),
  },

  order: ['intro', 'A', 'B'],
  loopFrom: 1,
};
