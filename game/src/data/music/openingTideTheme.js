import { buildSting } from './parts/openingStings.js';

// "Green Weather": Chapter 5's opening sting (src/title/openings/tideHeld.js). (draft, 6 Dec 2026)
// G major in the sun, a harp and a flute over a real wave; the storm comes in on shivering low strings
// and a deep drum for the thunder; a cymbal swells under the big wave and it breaks, a real recorded
// wave with it, on E flat; and the tide holds on G major.

const INSTRUMENTS = {
  sea: { sample: 'seaWaves', volume: 0.16, ring: true, reverb: 0.3 },
  harp: { sample: 'harp', volume: 0.19, ring: true, reverb: 0.5, pan: -0.1 },
  flute: { sample: 'flute', volume: 0.14, attack: 0.05, release: 0.7, reverb: 0.5, pan: 0.2 },
  celloTrem: { sample: 'cellosTrem', volume: 0.15, attack: 0.6, release: 1.2, reverb: 0.5, pan: -0.25 },
  violinTrem: { sample: 'violinsTrem', volume: 0.1, attack: 0.8, release: 1.2, reverb: 0.55, pan: 0.2 },
  thunder: { sample: 'bassDrumDeep', drum: 'sample', volume: 0.3, ring: true, reverb: 0.6 },
  roll: { sample: 'timpaniRoll', volume: 0.16, reverb: 0.5, release: 0.8 },
  swell: { sample: 'cymbalSwell', drum: 'sample', volume: 0.2, ring: true, reverb: 0.5 },
  crash: { sample: 'crash', drum: 'sample', volume: 0.16, ring: true, reverb: 0.5 },
  horn: { sample: 'horns', volume: 0.13, attack: 0.15, release: 1.6, reverb: 0.55, pan: -0.1 },
  horn2: { sample: 'horns', volume: 0.11, attack: 0.15, release: 1.6, reverb: 0.55, pan: 0.1 },
  cello: { sample: 'cellos', volume: 0.17, attack: 0.3, release: 1.8, reverb: 0.55, pan: -0.3 },
  violin: { sample: 'violins', volume: 0.11, attack: 0.4, release: 1.8, reverb: 0.6, pan: 0.25 },
};

export const OPENING_TIDE_THEME = buildSting({
  title: 'Green Weather',
  instruments: INSTRUMENTS,
  write({ note, chord, run, hit }) {
    // The sun on the sea.
    note('intro', 'sea', 0, 61);
    run('intro', 'harp', 0, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5']);
    [[2, 'D6', 2], [4, 'B5', 1], [5, 'G5', 1], [6, 'A5', 3]].forEach(([at, n, len]) => note('intro', 'flute', at, n, len));
    // The storm (2.25 s): the light goes green.
    note('intro', 'celloTrem', 9, 'G2', 9);
    chord('intro', ['violinTrem', 'horn'], 10, ['Bb3', 'D3'], 8);
    hit('intro', 'thunder', 11);
    note('intro', 'sea', 12, 63);
    // The swell under the big wave, loudest as it breaks.
    hit('intro', 'swell', 10);
    note('intro', 'roll', 14, 'G2', 4);

    // CHAPTER FIVE (4.75 s).
    chord('land', ['cello', 'celloTrem', 'violinTrem'], 1, ['G2', 'D3', 'Bb3'], 4);
    // The wave breaks (5.75 s): E flat.
    note('land', 'sea', 5, 67);
    hit('land', 'crash', 5);
    chord('land', ['cello', 'horn', 'horn2', 'violin'], 5, ['Eb2', 'Bb3', 'G3', 'Eb5'], 4);
    // And holds: G major.
    chord('land', ['cello', 'horn', 'horn2', 'violin', 'celloTrem'], 9, ['G2', 'B3', 'D4', 'D5', 'G3'], 7);
    note('land', 'harp', 9, 'G2');
    run('land', 'harp', 10, ['D4', 'G4', 'B4'], 2);
    note('land', 'sea', 12, 60);
  },
});
