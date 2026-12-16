import { buildSting } from './parts/openingStings.js';

// "Still Warm": Chapter 6's opening sting (src/title/openings/whatBurned.js). (draft, 6 Dec 2026)
// C minor, smouldering. A low wind and a cello drone; the ground breathing (a deep drum, twice, lub-dub);
// a hushed choir; embers going up on the glockenspiel. CHAPTER SIX on soft horns; the name glows up on
// a gong and low brass on C minor, and it brightens to A flat as the letters get hot, and stays there.

const INSTRUMENTS = {
  wind: { sample: 'windGust', volume: 0.08, ring: true, reverb: 0.55, pan: -0.2, muffle: 1600 },
  cello: { sample: 'cellos', volume: 0.17, attack: 1.2, release: 1.8, reverb: 0.55, pan: -0.3 },
  viola: { sample: 'violas', volume: 0.11, attack: 1, release: 1.8, reverb: 0.6, pan: 0.05 },
  violin: { sample: 'violins', volume: 0.08, attack: 1, release: 2, reverb: 0.65, pan: 0.25 },
  choir: { sample: 'choir', volume: 0.08, attack: 1, release: 2, reverb: 0.75, pan: -0.05 },
  choir2: { sample: 'choir', volume: 0.07, attack: 1, release: 2, reverb: 0.75, pan: 0.1 },
  breath: { sample: 'bassDrumDeep', drum: 'sample', volume: 0.22, ring: true, reverb: 0.5 },
  glock: { sample: 'glock', volume: 0.05, ring: true, reverb: 0.75, pan: 0.3, echo: { time: 0.5, feedback: 0.2, mix: 0.15 } },
  horn: { sample: 'hornsSoft', volume: 0.13, attack: 0.5, release: 1.8, reverb: 0.55, pan: -0.05 },
  trombone: { sample: 'trombone', volume: 0.12, attack: 0.25, release: 1.8, reverb: 0.55, pan: 0.1 },
  gong: { sample: 'gong', drum: 'sample', volume: 0.2, ring: true, reverb: 0.6 },
};

export const OPENING_ASH_THEME = buildSting({
  title: 'Still Warm',
  instruments: INSTRUMENTS,
  write({ note, chord, hit }) {
    note('intro', 'wind', 0, 'C4');
    note('intro', 'cello', 0, 'C2', 18);
    // The ground breathes: lub-dub, twice.
    hit('intro', 'breath', 4);
    hit('intro', 'breath', 5);
    hit('intro', 'breath', 12);
    hit('intro', 'breath', 13);
    chord('intro', ['choir', 'choir2'], 6, ['Eb4', 'G4'], 12);
    note('intro', 'viola', 8, 'G3', 10);
    // Embers.
    note('intro', 'glock', 7, 'G6');
    note('intro', 'glock', 10, 'C7');
    note('intro', 'glock', 15, 'Eb7');

    // CHAPTER SIX (4.75 s).
    chord('land', ['cello', 'viola', 'horn', 'choir', 'choir2'], 1, ['C2', 'G3', 'C3', 'Eb4', 'G4'], 4);
    // The name glows (5.75 s): gong and low brass on C minor...
    hit('land', 'gong', 5);
    chord('land', ['cello', 'viola', 'horn', 'trombone', 'choir', 'choir2', 'violin'], 5, ['C2', 'G3', 'Eb3', 'C3', 'C4', 'G4', 'Eb5'], 4);
    // ...and gets hot: A flat, and it stays.
    chord('land', ['cello', 'viola', 'horn', 'trombone', 'choir', 'choir2', 'violin'], 9, ['Ab1', 'Eb3', 'C3', 'Ab2', 'C4', 'Ab4', 'G5'], 7);
    hit('land', 'breath', 9);
    note('land', 'glock', 10, 'G6');
    note('land', 'glock', 13, 'C7');
  },
});
