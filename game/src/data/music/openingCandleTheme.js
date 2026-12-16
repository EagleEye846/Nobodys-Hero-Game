import { buildSting } from './parts/openingStings.js';

// "A Wick in the Dark": Chapter 1's opening sting (src/title/openings/candlehollow.js). (draft, 6 Dec 2026)
// D minor, warming to F. A soft drone in the dark; a spark falls on the glockenspiel; the candle catches
// on a low harp note and its light spreads up the harp; each pair of candelabras catching is a little
// bell. CHAPTER ONE comes in on soft horns, and the name lands on B flat (add 9), the harp running up
// with its letters, then home to F with the bells ringing on.

const INSTRUMENTS = {
  violaLo: { sample: 'violas', volume: 0.16, attack: 1.4, release: 1.6, reverb: 0.6, pan: -0.2 },
  violaHi: { sample: 'violas', volume: 0.13, attack: 1.4, release: 1.6, reverb: 0.6, pan: 0.1 },
  violin: { sample: 'violins', volume: 0.1, attack: 1.2, release: 1.8, reverb: 0.65, pan: 0.25 },
  cello: { sample: 'cellos', volume: 0.16, attack: 0.9, release: 1.8, reverb: 0.55, pan: -0.3 },
  harp: { sample: 'harp', volume: 0.22, ring: true, reverb: 0.55, pan: -0.1 },
  glock: { sample: 'glock', volume: 0.07, ring: true, reverb: 0.7, pan: 0.25, echo: { time: 0.375, feedback: 0.25, mix: 0.18 } },
  chime: { sample: 'chimes', volume: 0.08, ring: true, reverb: 0.7, pan: 0.15 },
  horn: { sample: 'hornsSoft', volume: 0.12, attack: 0.5, release: 1.6, reverb: 0.55, pan: -0.05 },
  choir: { sample: 'choir', volume: 0.08, attack: 0.8, release: 2, reverb: 0.7, pan: 0.05 },
};

export const OPENING_CANDLE_THEME = buildSting({
  title: 'A Wick in the Dark',
  instruments: INSTRUMENTS,
  write({ note, chord, run }) {
    // The dark: a drone on D and A.
    chord('intro', ['violaLo', 'violaHi'], 0, ['D3', 'A3'], 18);
    // The spark, falling (0.5 to 1.5 s).
    run('intro', 'glock', 2, ['A6', 'F6', 'D6'], 2);
    // It catches (1.75 s), and the light spreads.
    note('intro', 'harp', 7, 'D2');
    note('intro', 'chime', 7, 'A4');
    run('intro', 'harp', 8, ['A2', 'D3', 'F3', 'A3', 'D4']);
    // The candelabras, a pair at a time (3, 3.5 and 4 s).
    note('intro', 'glock', 12, 'A6');
    note('intro', 'harp', 12, 'F4');
    note('intro', 'glock', 14, 'C7');
    note('intro', 'harp', 14, 'A4');
    note('intro', 'glock', 16, 'D7');
    note('intro', 'harp', 16, 'D5');
    note('intro', 'violin', 12, 'F4', 6);
    note('intro', 'cello', 10, 'D2', 8);

    // CHAPTER ONE (4.75 s).
    chord('land', ['cello', 'violaLo', 'violaHi', 'horn'], 1, ['G2', 'D3', 'Bb3', 'G3'], 4);
    // The name (5.75 s): B flat (add 9), the harp running up with the letters.
    chord('land', ['cello', 'violaLo', 'violaHi', 'violin', 'horn', 'choir'], 5, ['Bb2', 'F3', 'D4', 'C5', 'F3', 'D4'], 4);
    run('land', 'harp', 5, ['Bb2', 'F3', 'D4', 'F4']);
    // Home to F (6.75 s), the bells ringing on.
    chord('land', ['cello', 'violaLo', 'violaHi', 'violin', 'horn', 'choir'], 9, ['F2', 'C3', 'A3', 'G4', 'C3', 'A3'], 7);
    note('land', 'harp', 9, 'F2');
    note('land', 'glock', 9, 'C7');
    note('land', 'glock', 11, 'A6');
    note('land', 'chime', 9, 'F4');
  },
});
