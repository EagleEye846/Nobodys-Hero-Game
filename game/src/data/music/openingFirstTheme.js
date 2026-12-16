import { buildSting } from './parts/openingStings.js';

// "The Ground Gives Way": Chapter 4's opening sting (src/title/openings/theFirst.js). (draft, 6 Dec 2026)
// A bright little C major tune for the sunny field, a crack, a cymbal swelling and the harp falling
// away down three octaves; then underground: a choir and bowed vibes on A flat, wide-eyed. The name
// lands with a deep drum, and the crystals glint over C (add 9).

const INSTRUMENTS = {
  flute: { sample: 'flute', volume: 0.16, attack: 0.04, release: 0.5, reverb: 0.45, pan: 0.15 },
  pizz: { sample: 'violinsPizz', volume: 0.14, ring: true, reverb: 0.4, pan: -0.15 },
  bassPizz: { sample: 'cellosPizz', volume: 0.17, ring: true, reverb: 0.4, pan: -0.25 },
  glock: { sample: 'glock', volume: 0.06, ring: true, reverb: 0.6, pan: 0.3 },
  harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.6, pan: 0 },
  swell: { sample: 'cymbalSwell', drum: 'sample', volume: 0.16, ring: true, reverb: 0.5 },
  crack: { sample: 'timpani', volume: 0.2, ring: true, reverb: 0.4 },
  choir: { sample: 'choir', volume: 0.1, attack: 0.9, release: 2, reverb: 0.75, pan: -0.05 },
  choir2: { sample: 'choir', volume: 0.08, attack: 0.9, release: 2, reverb: 0.75, pan: 0.1 },
  vibes: { sample: 'vibesBowed', volume: 0.1, attack: 0.6, release: 2, reverb: 0.75, pan: 0.2 },
  cello: { sample: 'cellos', volume: 0.17, attack: 0.5, release: 1.8, reverb: 0.55, pan: -0.3 },
  drum: { sample: 'concertBassDrum', drum: 'sample', volume: 0.32, ring: true, reverb: 0.4 },
  glass: { sample: 'glass', volume: 0.07, ring: true, reverb: 0.75, pan: 0.3 },
};

export const OPENING_FIRST_THEME = buildSting({
  title: 'The Ground Gives Way',
  instruments: INSTRUMENTS,
  write({ note, chord, run, hit }) {
    // The field in the sun.
    [[0, 'E5', 1], [1, 'G5', 1], [2, 'C6', 2], [4, 'B5', 1], [5, 'G5', 1], [6, 'A5', 2]].forEach(([at, n, len]) => note('intro', 'flute', at, n, len));
    run('intro', 'bassPizz', 0, ['C3', 'G3', 'C3', 'G3'], 2);
    run('intro', 'pizz', 1, ['E4', 'E4', 'F4', 'F4'], 2);
    note('intro', 'glock', 2, 'C7');
    // The crack (2.25 s) and the swell into the fall.
    note('intro', 'crack', 9, 'G2');
    note('intro', 'crack', 10, 'F#2');
    hit('intro', 'swell', 6);
    // Falling: the harp down three octaves (3 to 4.25 s).
    run('intro', 'harp', 12, ['C6', 'G5', 'C5', 'G4', 'C4', 'G3']);

    // Underground (4.5 s): A flat, wide-eyed.
    chord('land', ['choir', 'choir2', 'vibes'], 0, ['Ab3', 'Eb4', 'C5'], 5);
    note('land', 'cello', 0, 'Ab2', 5);
    // The name lands (5.75 s): a deep drum, then C (add 9).
    hit('land', 'drum', 5);
    note('land', 'crack', 5, 'C3');
    chord('land', ['cello', 'choir', 'choir2', 'vibes'], 5, ['C2', 'G3', 'E4', 'D5'], 11);
    note('land', 'harp', 5, 'C2');
    run('land', 'glass', 7, ['D6', 'G6', 'E6'], 2);
    note('land', 'glock', 9, 'G6');
  },
});
