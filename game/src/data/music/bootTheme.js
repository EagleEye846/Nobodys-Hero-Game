import { midi } from '../../audio/notation.js';

// "Up Under the Umbrella": the Steam boot video's song (notes/pfp/bootIntro.html,
// rendered by notes/pfp/renderBoot.py). Ten seconds, written to the
// picture: a night over the hills, a wind geyser, the hero and Ves rising on
// it hand in hand under her umbrella; the umbrella becomes the boot logo's
// disc and the wind curls round it as the arc. Gentle on purpose: it plays
// as the TV wakes up, so nothing loud or sudden.
//
// F major, 4/4 at 75 (a step is a 16th, 0.2 s). Fifty steps, the whole
// video. Real recordings throughout: soft violas and violins, harp, flute,
// glockenspiel, grand piano and a real gust of wind.
//
//   0.0-1.6   out of the dark: the strings breathe in on F (add 9); the
//             harp starts climbing with the wind
//   1.6-3.8   they rise into view: Ves's motif (C C, up to A, Bb G A) on
//             flute and glockenspiel, its last A landing as they hover
//   4.0-5.6   D minor, then B flat: the two of them fade and the umbrella
//             opens out into the disc; the harp runs up
//   5.6-7.0   a real gust as the arc sweeps round
//   7.0-10    home to F (add 9); the piano answers the motif's tail
//             (Bb G A) and everything fades with the picture
//
// Not a loop. (draft)

const BPM = 75;
const LEN = 50; // 10 s

const line = () => Array(LEN).fill('.');
const n = (note) => (typeof note === 'number' ? note : midi(note));
const hold = (note, len) => [n(note), ...Array(len - 1).fill('-')];
function lay(t, track, at, steps) {
  const row = (t[track] ??= line());
  steps.forEach((s, i) => { if (at + i < LEN && at + i >= 0) row[at + i] = s; });
}
function chord(t, names, at, notes, len) {
  notes.forEach((note, i) => lay(t, names[i], at, hold(note, len)));
}
const STRINGS = ['violaLo', 'violaHi', 'violin1', 'violin2'];

const INSTRUMENTS = {
  // The sky: soft strings, slow in, slow out.
  violaLo: { sample: 'violas', volume: 0.2, attack: 1.2, release: 1.6, reverb: 0.55, pan: -0.25 },
  violaHi: { sample: 'violas', volume: 0.17, attack: 1.2, release: 1.6, reverb: 0.55, pan: -0.05 },
  violin1: { sample: 'violins', volume: 0.13, attack: 1.4, release: 1.8, reverb: 0.6, pan: 0.15 },
  violin2: { sample: 'violins', volume: 0.11, attack: 1.4, release: 1.8, reverb: 0.6, pan: 0.3 },
  // The wind lifting them: harp.
  harp: { sample: 'harp', volume: 0.22, ring: true, reverb: 0.55, pan: -0.1 },
  // Ves: her motif on flute, a glockenspiel glinting over it.
  flute: { sample: 'flute', volume: 0.2, attack: 0.06, release: 0.9, reverb: 0.55, pan: 0.1 },
  glock: { sample: 'glock', volume: 0.08, ring: true, reverb: 0.65, pan: 0.3, echo: { time: 0.4, feedback: 0.22, mix: 0.16 } },
  // The arc.
  wind: { sample: 'windGust', volume: 0.08, ring: true, reverb: 0.6, pan: 0.25, muffle: 2200 },
  // Home.
  pianoLo: { sample: 'grandPiano', volume: 0.24, ring: true, reverb: 0.5, pan: -0.15 },
  piano: { sample: 'grandPiano', volume: 0.27, ring: true, reverb: 0.55, pan: 0.05 },
};

function song() {
  const t = {};
  // Strings: F add 9, D minor 7, B flat major 7, F add 9.
  chord(t, STRINGS, 0, ['F3', 'C4', 'G4', 'A4'], 20);
  chord(t, STRINGS, 20, ['D3', 'A3', 'C4', 'F4'], 8);
  chord(t, STRINGS, 28, ['D3', 'F3', 'Bb3', 'A4'], 7);
  chord(t, STRINGS, 35, ['F3', 'C4', 'G4', 'A4'], 15);
  lay(t, 'pianoLo', 0, [n('F2')]);
  lay(t, 'pianoLo', 20, [n('D2')]);
  lay(t, 'pianoLo', 28, [n('Bb1')]);
  lay(t, 'pianoLo', 35, [n('F2')]);

  // Harp: climbing with the wind as they rise, a run up as the umbrella opens.
  ['F2', 'C3', 'G3', 'A3', 'C4', 'F4', 'G4', 'A4'].forEach((note, i) => lay(t, 'harp', 4 + i * 2, [n(note)]));
  ['D3', 'A3', 'C4', 'F4'].forEach((note, i) => lay(t, 'harp', 20 + i * 2, [n(note)]));
  ['Bb2', 'D3', 'F3', 'A3', 'Bb3', 'D4', 'F4'].forEach((note, i) => lay(t, 'harp', 28 + i, [n(note)]));
  [[37, 'C3'], [39, 'A3'], [41, 'G4'], [43, 'C5']].forEach(([at, note]) => lay(t, 'harp', at, [n(note)]));

  // Ves's motif as they rise: C C, up to A, Bb G A; the A lands as they hover.
  const ves = [[8, 'C5', 2], [10, 'C5', 2], [12, 'A5', 3], [15, 'Bb5', 2], [17, 'G5', 2], [19, 'A5', 9]];
  for (const [at, note, len] of ves) lay(t, 'flute', at, hold(note, len));
  for (const [at, note] of ves) lay(t, 'glock', at, [n(note) + 12]);

  // The gust as the arc sweeps round.
  lay(t, 'wind', 27, [n('C4')]);

  // Home: the piano answers the motif's tail, Bb G A, and rests on the third.
  [[37, 'C5'], [39, 'A4'], [41, 'Bb4'], [42, 'G4'], [43, 'A4']].forEach(([at, note]) => lay(t, 'piano', at, [n(note)]));
  lay(t, 'glock', 43, [n('A6')]);

  for (const k of Object.keys(INSTRUMENTS)) t[k] ??= line();
  return t;
}

export const BOOT_THEME = {
  title: 'Up Under the Umbrella',
  bpm: BPM,
  stepsPerBeat: 4,
  loop: false,
  volume: 0.9,
  instruments: INSTRUMENTS,
  sections: { main: song() },
  order: ['main'],
};
