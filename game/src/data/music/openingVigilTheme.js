import { buildSting } from './parts/openingStings.js';

// "Up Into the Snow": Chapter 2's opening sting (src/title/openings/mountVigil.js). (draft, 6 Dec 2026)
// A minor, lifting to C. A gust of real wind, shivering strings coming up out of it and a harp climbing
// as the view climbs; a few glockenspiel flakes. CHAPTER TWO on soft horns; the name comes up on F (add 9)
// with a timpani roll under it, and the climb tops out on C, wind and bells over it.

const INSTRUMENTS = {
  wind: { sample: 'windGust', volume: 0.09, ring: true, reverb: 0.6, pan: 0.2, muffle: 2400 },
  tremLo: { sample: 'violinsTrem', volume: 0.1, attack: 1.2, release: 1.4, reverb: 0.6, pan: -0.2 },
  tremHi: { sample: 'violinsTrem', volume: 0.08, attack: 1.2, release: 1.4, reverb: 0.6, pan: 0.25 },
  cello: { sample: 'cellos', volume: 0.17, attack: 0.8, release: 1.6, reverb: 0.55, pan: -0.3 },
  viola: { sample: 'violas', volume: 0.14, attack: 0.8, release: 1.6, reverb: 0.55, pan: 0 },
  harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.55, pan: -0.1 },
  glock: { sample: 'glock', volume: 0.06, ring: true, reverb: 0.75, pan: 0.3, echo: { time: 0.5, feedback: 0.25, mix: 0.18 } },
  horn: { sample: 'hornsSoft', volume: 0.14, attack: 0.4, release: 1.6, reverb: 0.55, pan: -0.05 },
  horn2: { sample: 'hornsSoft', volume: 0.11, attack: 0.4, release: 1.6, reverb: 0.55, pan: 0.1 },
  timpani: { sample: 'timpaniRoll', volume: 0.16, reverb: 0.45, release: 0.8 },
};

export const OPENING_VIGIL_THEME = buildSting({
  title: 'Up Into the Snow',
  instruments: INSTRUMENTS,
  write({ note, chord, run }) {
    note('intro', 'wind', 0, 'D4');
    chord('intro', ['tremLo', 'tremHi'], 2, ['A3', 'E4'], 16);
    // The harp climbing with the view.
    run('intro', 'harp', 4, ['A2', 'E3', 'A3', 'B3', 'C4', 'E4', 'A4'], 2);
    note('intro', 'cello', 8, 'A2', 10);
    note('intro', 'viola', 12, 'C4', 6);
    // Flakes.
    note('intro', 'glock', 5, 'E7');
    note('intro', 'glock', 9, 'B6');
    note('intro', 'glock', 13, 'A6');
    note('intro', 'wind', 12, 'C#4');

    // CHAPTER TWO (4.75 s).
    chord('land', ['cello', 'viola', 'horn', 'tremHi'], 1, ['D3', 'A3', 'F3', 'E5'], 4);
    note('land', 'timpani', 2, 'C3', 3);
    // The name comes up (5.75 s): F (add 9).
    chord('land', ['cello', 'viola', 'horn', 'horn2', 'tremLo', 'tremHi'], 5, ['F2', 'C4', 'A3', 'F3', 'G4', 'A4'], 4);
    run('land', 'harp', 5, ['F3', 'C4', 'G4', 'A4']);
    // The top: C (9th on top), wind and bells.
    chord('land', ['cello', 'viola', 'horn', 'horn2', 'tremLo', 'tremHi'], 9, ['C2', 'G3', 'E3', 'C3', 'G4', 'D5'], 7);
    note('land', 'harp', 9, 'C2');
    note('land', 'glock', 9, 'E7');
    note('land', 'glock', 11, 'D7');
    note('land', 'wind', 9, 'F4');
  },
});
