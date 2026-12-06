import { melody, chordLine, sustained, hits, repeat } from '../../audio/notation.js';

// "One Foot In Front Of The Other" (draft, 29 Nov 2026): the Barrow Tortoise's move off the gate, scored like
// the last ten minutes of a sports film. Played straight, which is the joke: a slow, enormous, heart-on-sleeve
// anthem for a tortoise taking two steps. D major, 76 a minute (one step a 16th). Real recordings throughout:
// horns and violins on the tune, trumpets doubling it at the top, the choir, cellos, timpani, a bass drum and
// cymbal swells. The scene starts it on the slam (tortoiseSpared.js, tortoiseBeaten.js) and the record
// scratch cuts it; the finale (the lying down, "It MOVED!") starts it again at `finale`.
//   rise    4 bars: cellos and the choir swelling, the timpani rolling up into it
//   anthem  8 bars: the tune, horns and violins, I V vi IV, a crash every two bars
//   anthem2 8 bars: the tune again an octave up on the violins and trumpets, everything in
//   finale  4 bars: the last climb and one huge held D

const BAR = 16;
const tune = (text) => melody(text, 4); // one token a beat
const rest = (bars) => Array(bars * BAR).fill('.');
const full = (chords, octave) => [0, 1, 2].map((v) => sustained(chords, BAR, v, octave));

const RISE_CHORDS = 'D D G A';
const ANTHEM_CHORDS = 'D A Bm G D A G A';
const FINALE_CHORDS = 'G A D D';

const ANTHEM_TUNE = tune(`
  F#4 - E4 D4 | E4 - - A3 | B3 - C#4 D4 | D4 - E4 - |
  F#4 - G4 A4 | A4 - B4 - | A4 - G4 F#4 | E4 - - - |
`);
const ANTHEM2_TUNE = tune(`
  F#5 - E5 D5 | E5 - - A4 | B4 - C#5 D5 | D5 - E5 - |
  F#5 - G5 A5 | A5 - B5 C#6 | D6 - C#6 B5 | A5 - - - |
`);
const FINALE_TUNE = tune(`
  B5 - A5 G5 | A5 - C#6 - | D6 - - - | - - - - |
`);

const ROLL = [0, '.', 0, '.', 0, '.', 0, '.', 0, 0, 0, 0, 0, 0, 0, 0];
const POUND = [0, '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.', 0, '.', 0, '.'];
const CRASH_EVERY_TWO = repeat([...hits('x...............'), ...rest(1)], 4);

const S = (sample, volume, extra = {}) => ({ sample, volume, release: 0.6, reverb: 0.5, ...extra });

export const TORTOISE_TRIUMPH_THEME = {
  title: 'One Foot In Front Of The Other',
  bpm: 76,
  stepsPerBeat: 4,
  volume: 0.8,

  instruments: {
    horns: S('horns', 0.42, { attack: 0.05 }),
    violins: S('violins', 0.36, { attack: 0.06 }),
    trumpet: S('trumpet', 0.26, { attack: 0.03, pan: 0.15 }),
    choirA: S('choir', 0.2, { attack: 0.5, release: 1.2, pan: -0.3 }),
    choirB: S('choir', 0.2, { attack: 0.5, release: 1.2 }),
    choirC: S('choir', 0.2, { attack: 0.5, release: 1.2, pan: 0.3 }),
    strA: S('violas', 0.18, { attack: 0.3, release: 1, pan: -0.35 }),
    strB: S('violas', 0.18, { attack: 0.3, release: 1 }),
    strC: S('violins', 0.14, { attack: 0.3, release: 1, pan: 0.35 }),
    cellos: S('cellos', 0.4, { attack: 0.2, release: 1 }),
    timpani: { sample: 'timpani', volume: 0.5, ring: true, reverb: 0.4 },
    bassDrum: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.5 },
    crash: { sample: 'crash', drum: 'sample', volume: 0.4, ring: true, reverb: 0.5 },
    swell: { sample: 'cymbalSwell', drum: 'sample', volume: 0.45, ring: true, reverb: 0.4 },
  },

  sections: {
    rise: {
      cellos: sustained(RISE_CHORDS, BAR, 0, 2),
      ...Object.fromEntries(full(RISE_CHORDS, 3).map((line, i) => [['choirA', 'choirB', 'choirC'][i], line])),
      timpani: [...rest(2), ...chordLine('G', POUND, 2), ...chordLine('A', ROLL, 2)],
      swell: [...rest(2), ...hits('x...............'), ...rest(1)],
    },
    anthem: {
      horns: ANTHEM_TUNE,
      violins: ANTHEM_TUNE.map((n) => (typeof n === 'number' ? n + 12 : n)),
      cellos: sustained(ANTHEM_CHORDS, BAR, 0, 2),
      ...Object.fromEntries(full(ANTHEM_CHORDS, 3).map((line, i) => [['strA', 'strB', 'strC'][i], line])),
      choirB: sustained(ANTHEM_CHORDS, BAR, 2, 3),
      timpani: chordLine(ANTHEM_CHORDS, POUND, 2),
      bassDrum: repeat(hits('x.......x.......'), 8),
      crash: CRASH_EVERY_TWO,
    },
    anthem2: {
      violins: ANTHEM2_TUNE,
      trumpet: ANTHEM2_TUNE,
      horns: ANTHEM2_TUNE.map((n) => (typeof n === 'number' ? n - 12 : n)),
      cellos: sustained(ANTHEM_CHORDS, BAR, 0, 2),
      ...Object.fromEntries(full(ANTHEM_CHORDS, 3).map((line, i) => [['choirA', 'choirB', 'choirC'][i], line])),
      ...Object.fromEntries(full(ANTHEM_CHORDS, 4).map((line, i) => [['strA', 'strB', 'strC'][i], line])),
      timpani: chordLine(ANTHEM_CHORDS, [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, 0, 0, 0], 2),
      bassDrum: repeat(hits('x...x...x...x...'), 8),
      crash: CRASH_EVERY_TWO,
    },
    finale: {
      violins: FINALE_TUNE,
      trumpet: FINALE_TUNE,
      horns: FINALE_TUNE.map((n) => (typeof n === 'number' ? n - 12 : n)),
      cellos: sustained(FINALE_CHORDS, BAR, 0, 2),
      ...Object.fromEntries(full(FINALE_CHORDS, 3).map((line, i) => [['choirA', 'choirB', 'choirC'][i], line])),
      ...Object.fromEntries(full(FINALE_CHORDS, 4).map((line, i) => [['strA', 'strB', 'strC'][i], line])),
      timpani: [...chordLine('G', POUND, 2), ...chordLine('A', ROLL, 2), ...chordLine('D', [0, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.'], 2), ...rest(1)],
      bassDrum: [...rest(2), ...hits('x...............'), ...rest(1)],
      crash: [...rest(2), ...hits('x...............'), ...rest(1)],
      swell: [...rest(1), ...hits('x...............'), ...rest(2)],
    },
  },

  order: ['rise', 'anthem', 'anthem2', 'finale'],
  loopFrom: 1,
};
