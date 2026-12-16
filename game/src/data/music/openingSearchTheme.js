import { buildSting } from './parts/openingStings.js';

// "A Light Between the Trees": Chapter 3's opening sting (src/title/openings/theSearch.js). (draft, 6 Dec 2026)
// E minor. Plucked cellos walking with the light through the red wood, a lone oboe calling and getting
// no answer, soft violas under it. CHAPTER THREE on a C major 7; the name on E minor (add 9) with a
// chime, and the oboe trying its call once more, quieter.

const INSTRUMENTS = {
  pizz: { sample: 'cellosPizz', volume: 0.2, ring: true, reverb: 0.45, pan: -0.2 },
  viola: { sample: 'violas', volume: 0.12, attack: 1.3, release: 1.6, reverb: 0.6, pan: -0.1 },
  viola2: { sample: 'violas', volume: 0.1, attack: 1.3, release: 1.6, reverb: 0.6, pan: 0.15 },
  violin: { sample: 'violins', volume: 0.09, attack: 1, release: 1.8, reverb: 0.65, pan: 0.25 },
  cello: { sample: 'cellos', volume: 0.15, attack: 0.8, release: 1.8, reverb: 0.55, pan: -0.3 },
  oboe: { sample: 'oboe', volume: 0.15, attack: 0.08, release: 0.8, reverb: 0.55, pan: 0.1 },
  harp: { sample: 'harp', volume: 0.17, ring: true, reverb: 0.55, pan: -0.05 },
  chime: { sample: 'chimes', volume: 0.08, ring: true, reverb: 0.7, pan: 0.2 },
};

export const OPENING_SEARCH_THEME = buildSting({
  title: 'A Light Between the Trees',
  instruments: INSTRUMENTS,
  write({ note, chord, run }) {
    chord('intro', ['viola', 'viola2'], 0, ['E3', 'B3'], 18);
    // Footsteps through the leaves.
    run('intro', 'pizz', 0, ['E2', 'B2', 'E3', 'D3', 'C3', 'B2', 'A2', 'B2', 'E2'], 2);
    // The call: B, up to E, D B A, G.
    [[4, 'B4', 2], [6, 'E5', 2], [8, 'D5', 1], [9, 'B4', 1], [10, 'A4', 2], [12, 'G4', 4]].forEach(([at, n, len]) => note('intro', 'oboe', at, n, len));
    run('intro', 'harp', 12, ['G3', 'B3', 'E4'], 2);

    // CHAPTER THREE (4.75 s): C major 7.
    chord('land', ['cello', 'viola', 'viola2', 'violin'], 1, ['C3', 'G3', 'E4', 'B4'], 4);
    note('land', 'pizz', 1, 'C2');
    // The name (5.75 s): E minor (add 9).
    chord('land', ['cello', 'viola', 'viola2', 'violin'], 5, ['E2', 'B3', 'G4', 'F#5'], 11);
    note('land', 'pizz', 5, 'E2');
    note('land', 'chime', 5, 'E5');
    run('land', 'harp', 5, ['E3', 'B3', 'G4', 'B4']);
    // The call once more, quieter, and it hangs.
    [[9, 'B4', 1], [10, 'E5', 2], [12, 'D5', 4]].forEach(([at, n, len]) => note('land', 'oboe', at, n, len));
  },
});
