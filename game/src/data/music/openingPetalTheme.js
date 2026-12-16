import { buildSting } from './parts/openingStings.js';

// "A Gust of Blossom": Chapter 7's opening sting (src/title/openings/petalfall.js). (draft, 6 Dec 2026)
// D major pentatonic, light and bright. A harp tumbling down like petals, plucked strings skipping,
// and a flute tune over it; a real gust of wind sweeps the title in, the strings bloom on G (add 9)
// and the glockenspiel scatters as the letters land; home on D, still blowing.

const INSTRUMENTS = {
  harp: { sample: 'harp', volume: 0.18, ring: true, reverb: 0.5, pan: -0.1 },
  pizz: { sample: 'violinsPizz', volume: 0.13, ring: true, reverb: 0.4, pan: 0.15 },
  bassPizz: { sample: 'cellosPizz', volume: 0.16, ring: true, reverb: 0.4, pan: -0.25 },
  flute: { sample: 'flute', volume: 0.15, attack: 0.04, release: 0.6, reverb: 0.5, pan: 0.2 },
  wind: { sample: 'windGust', volume: 0.1, ring: true, reverb: 0.5, pan: 0.3, muffle: 3000 },
  viola: { sample: 'violas', volume: 0.12, attack: 0.5, release: 1.6, reverb: 0.55, pan: -0.1 },
  violin: { sample: 'violins', volume: 0.1, attack: 0.5, release: 1.6, reverb: 0.6, pan: 0.2 },
  violin2: { sample: 'violins', volume: 0.08, attack: 0.5, release: 1.6, reverb: 0.6, pan: 0.35 },
  cello: { sample: 'cellos', volume: 0.15, attack: 0.4, release: 1.6, reverb: 0.5, pan: -0.3 },
  glock: { sample: 'glock', volume: 0.06, ring: true, reverb: 0.6, pan: 0.25 },
};

export const OPENING_PETAL_THEME = buildSting({
  title: 'A Gust of Blossom',
  instruments: INSTRUMENTS,
  write({ note, chord, run }) {
    // Petals coming down.
    run('intro', 'harp', 0, ['A5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'F#4', 'E4']);
    run('intro', 'bassPizz', 2, ['D3', 'A3', 'D3', 'A3', 'G3', 'D3', 'A3', 'E3'], 2);
    run('intro', 'pizz', 3, ['F#4', 'A4', 'F#4', 'A4', 'G4', 'B4', 'A4'], 2);
    // The tune.
    [[6, 'A5', 1], [7, 'B5', 1], [8, 'D6', 2], [10, 'E6', 1], [11, 'D6', 1], [12, 'B5', 2], [14, 'A5', 4]].forEach(([at, n, len]) => note('intro', 'flute', at, n, len));
    note('intro', 'viola', 10, 'D4', 8);

    // CHAPTER SEVEN (4.75 s).
    chord('land', ['cello', 'viola', 'violin'], 1, ['B2', 'F#3', 'D4'], 3);
    // The gust (5 s), and the bloom as the letters land: G (add 9).
    note('land', 'wind', 2, 'E4');
    chord('land', ['cello', 'viola', 'violin', 'violin2'], 4, ['G2', 'D4', 'A4', 'B4'], 4);
    run('land', 'harp', 4, ['G3', 'D4', 'A4', 'B4', 'D5']);
    run('land', 'glock', 5, ['D7', 'B6', 'A6', 'F#6'], 1);
    // Home on D, still blowing.
    chord('land', ['cello', 'viola', 'violin', 'violin2'], 9, ['D2', 'A3', 'F#4', 'E5'], 7);
    note('land', 'harp', 9, 'D3');
    note('land', 'flute', 9, 'F#6', 4);
    note('land', 'flute', 13, 'E6', 3);
    note('land', 'wind', 11, 'C4');
  },
});
