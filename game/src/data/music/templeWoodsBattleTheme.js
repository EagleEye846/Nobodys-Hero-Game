import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, fills, stopdown, scatter,
} from './parts/chapter7.js';
import { ORCHESTRA } from './parts/usurper.js';

// "Frost on the Steps" (draft, 8 December 2026): the Temple Woods' fight song (chapter 7, act one's dungeon).
// The cedars are old, the steps are narrow and the cold is coming down the hill; whatever is on them has been
// waiting a hundred years and it hits. Driving, low, dark: a fight, never cheery. B minor.
//
// HOW IT GROWS OUT OF THE WOODS (not a copy of "Moss and Cedar" or "Hundred Years Young"): the same five notes
// (D E F# A B) and the PETAL CELL (B A F# E, a gap, D) but turned over three ways.
//   - THE HOOK has the cell kicked off the beat (B, B, A: a stutter on the first note) and its answer climbs
//     the other way round; the second time it comes home down the cell an octave up.
//   - B (the bells) turns the cell UPSIDE DOWN: B C# E F#, a gap, G. It rises where the cell falls, on bells
//     and soft horns over the half-time drums, like looking up the steps.
//   - E (the frost) bends the cell's fourth note a step flat (B A F natural, E): the one note the woods never
//     use, the tritone. The cold in the tune.
//
// THE RIFF is the engine: a gallop on the low strings, 8ths pushed on the one, root and fifth, in 3+3+2.
// Where the valley's fight plucks, this one saws. Taiko on the downbeats, a snare on two and four.
//
// B minor. 4/4 at 132 (16 steps a bar; a bar is 1.82 s). The intro plays once (2 bars); then it loops from A,
// 60 bars, about 1m50s:
//   intro  2  THE RIFF alone, the drums find it
//   A      8  THE HOOK on flute and plucked violins; the gallop, taiko
//   A1     8  the hook's second half on the violins; low strings and snare join
//   B      8  THE BELLS: the cell upside down, half time; the riff keeps going quietly
//   C      8  THE TEETH: the riff loud; horns and trombones stab the cell; Bm against C
//   K      4  THE BREAK: the cell alone, slow, low; the drums wind up; a beat of nothing
//   D      8  THE DROP: the hook on trumpets, violins, flute; big drums
//   D1     8  the second half; bells on the cell; the bass drum on every beat
//   E      8  THE FROST: the cell with the flat note, choir and glass, the riff thin; the taiko builds home

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Frost on the Steps', name, section, bars, BAR);
const fold = (track, top) => track.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const first = (bars) => ['x', ...Array(bars * BAR - 1).fill('.')];
const beat = (pattern, bars) => repeat(hits(pattern), bars);

// --- Harmony, a bar each ---
const H1_CHORDS = 'Bm Bm G G Bm Bm C F#';
const H2_CHORDS = 'Bm Bm G G Bm Bm A Bm';
const B_CHORDS = 'Bm G Em A Bm G Em F#';
const C_CHORDS = 'Bm Bm G G Em Em C F#';
const E_CHORDS = 'Bm Bm G Gm Bm Bm Em F#';

// --- THE HOOK, one token an 8th ---
const HOOK_1 = tune(`
  B4 - B4 A4 - F#4 E4 - | D4 - . D4 E4 F#4 - A4 | B4 - B4 A4 - F#4 E4 - | G4 - F#4 - E4 - D4 - |
  B5 - A5 F#5 - E5 D5 - | E5 - F#5 A5 - B5 - - | C6 - B5 - A5 - F#5 - | F#5 - - E5 F#5 - - - |
`);
const HOOK_2 = tune(`
  B4 - B4 A4 - F#4 E4 - | D4 - . D4 E4 F#4 - A4 | B4 - B4 A4 - F#4 E4 - | G4 - F#4 - E4 - D4 - |
  B5 - A5 F#5 - E5 D5 - | E5 - F#5 A5 - B5 - - | D6 - B5 - A5 - F#5 - | B5 - - - . . . . |
`);

// --- THE BELLS (B): the cell upside down, then its answers ---
const UPSIDE = tune(`
  B4 C#5 E5 F#5 . G5 - - | A5 - - F#5 - - E5 - | D5 E5 G5 A5 . B5 - - | A5 - F#5 - E5 - - - |
  B4 C#5 E5 F#5 . G5 - - | B5 - A5 - G5 - F#5 - | E5 - F#5 - G5 - A5 - | F#5 - - - - - . . |
`);
const BELLS = transpose(tune(`
  B4 C#5 E5 F#5 . G5 - - | . . . . . . . . | D5 E5 G5 A5 . B5 - - | . . . . . . . . |
  B4 C#5 E5 F#5 . G5 - - | . . . . . . . . | E5 - F#5 - G5 - A5 - | . . . . . . . . |
`), 12);

// --- THE TEETH (C): the cell stabbed, 3+3+2 ---
const STABS = tune(`
  B4 - - B4 - - A4 F#4 | E4 - - - D4 - - - | B4 - - B4 - - C5 A4 | G4 - - - F#4 - - - |
  E5 - - E5 - - D5 B4 | A4 - - - G4 - - - | E5 - - G5 - - E5 C5 | C#5 - A#4 - F#4 - - - |
`);

// --- THE BREAK (K): the cell slow (a token a quarter) ---
const SLOW_CELL = melody('B3 A3 F#3 E3 | . D3 - -', 4);

// --- THE FROST (E): the cell with the flat note (F natural for F#), slow and soft ---
const FROST = melody(`
  B4 A4 F4 E4 | . D4 - - | B4 A4 F4 E4 | . D4 - - |
  B4 A4 F4 E4 | . D4 - - | E4 F#4 A4 - | F#4 - - - |
`, 4);

// --- THE RIFF: a gallop, semitones above each chord's root (root and fifth only, so it fits any chord) ---
const GALLOP = [0, '.', 0, 0, '.', 0, '.', 7, '.', 0, 0, '.', 0, '.', 7, 12];
const riff = (chords, octave = 3, floor = 54) => chords.split(/\s+/).flatMap((c) => (
  chordLine(c, GALLOP, chordLine(c, [0], octave)[0] < floor ? octave + 1 : octave)));
const low = (chords) => riff(chords, 2, 40);
const PUSH = [0, '-', '.', 0, '-', '.', 0, '-', 0, '-', '.', 0, '-', '.', 7, '-'];
const push = (chords, octave = 2) => chordLine(chords, PUSH, octave);
const LONG = [0, ...Array(9).fill('-'), 0, '-', '-', '-', 7, '-'];

// --- Drums ---
const CLAY = [60, '.', 64, 65, 63, '.', 64, 60, '.', 60, 64, 65, 63, '.', 64, 65];
const CLAY_TURN = [60, '.', 63, '.', 60, 63, '.', 63, 60, 63, 63, 60, 63, 63, 63, 63];
const clay = (bars) => fills(CLAY, CLAY_TURN, bars, 4);
const DON = 'x..x..x...x.x...';
const DON_HALF = 'x.........x.....';
const SNARE = '....x.......x...';
const SNARE_TURN = '....x.......x.xx';
const KICK = 'x..x......x.....';
const KICK_FOUR = 'x...x...x...x...';
const SHAKE = 'x.xxx.xxx.xxx.xx';
const CELL_BELLS = transpose(tune(`
  B4 - B4 A4 - F#4 E4 - | . . . . . . . . | B4 - B4 A4 - F#4 E4 - | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | F#5 E5 C#5 B4 . A4 - - | . . . . . . . . |
`), 12);
const drips = (bars) => scatter(bars, BAR, Array.from({ length: bars }, (_, b) => [b, [9, 11, 7, 13][b % 4], ['F#6', 'D6', 'A5', 'B5'][b % 4]]));
const TOLL = scatter(8, BAR, [[0, 0, 'B3'], [2, 0, 'G3'], [4, 0, 'B3'], [6, 0, 'F#3']]);

export const TEMPLE_WOODS_BATTLE_THEME = {
  title: 'Frost on the Steps',
  bpm: 132,
  stepsPerBeat: 4,
  // Level with the other fight songs (tools/loudnessCheck.html).
  volume: 1.15,

  instruments: {
    flute: { sample: 'flute', volume: 0.3, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.1, humanize: { time: 0.006, volume: 0.08 } },
    snap: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.25, pan: 0.2, humanize: { time: 0.005, volume: 0.12 } },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.3 },
    horns: { ...ORCHESTRA.horns, volume: 0.34 },
    hornsSoft: { ...ORCHESTRA.hornsSoft, volume: 0.18 },
    bones: { ...ORCHESTRA.trombones, volume: 0.36, release: 0.1 },
    bells: { sample: 'glock', volume: 0.13, ring: true, reverb: 0.45, pan: 0.3 },
    chimes: { sample: 'chimes', volume: 0.12, ring: true, reverb: 0.7, pan: -0.1, muffle: 3000 },
    glass: { sample: 'glass', volume: 0.08, ring: true, reverb: 0.75, pan: 0.35, echo: { time: 0.5, feedback: 0.3, mix: 0.3 } },
    choir: { sample: 'choir', volume: 0.06, attack: 1.2, release: 1.8, reverb: 0.85, muffle: 2200 },
    harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.004, volume: 0.15 } },
    // The gallop.
    race: { ...ORCHESTRA.race, volume: 0.22 },
    pound: { ...ORCHESTRA.pound, volume: 0.36 },
    basses: { ...ORCHESTRA.basses, volume: 0.42 },
    bass: { sample: 'bassPizz', volume: 0.4, ring: true, reverb: 0.2, humanize: { time: 0.005, volume: 0.1 } },
    violas: { sample: 'violas', volume: 0.14, attack: 0.3, release: 0.8, reverb: 0.5, pan: 0.2 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.22, attack: 0.1 },
    // Drums.
    clay: { sample: 'clayDrum', volume: 0.36, ring: true, reverb: 0.25, pan: 0.15, humanize: { time: 0.004, volume: 0.2 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.1, ring: true, reverb: 0.2, pan: -0.3, humanize: { time: 0.005, volume: 0.3 } },
    don: { ...ORCHESTRA.taiko, volume: 0.5 },
    snare: { ...ORCHESTRA.snare, volume: 0.34 },
    ka: { ...ORCHESTRA.taikoHigh, volume: 0.3 },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.2 },
    crash: { ...ORCHESTRA.crash, volume: 0.24 },
  },

  sections: {
    intro: fit('intro', {
      race: riff('Bm Bm'),
      pound: low('Bm Bm'),
      clay: [...rest(1), ...CLAY_TURN],
      don: [...rest(1), ...hits('x...x...x...x...')],
    }, 2),

    A: fit('A', {
      flute: HOOK_1,
      snap: HOOK_1,
      race: riff(H1_CHORDS),
      pound: low(H1_CHORDS),
      bass: push(H1_CHORDS),
      clay: clay(8),
      don: beat(DON, 8),
      shaker: beat(SHAKE, 8),
    }, 8),

    A1: fit('A1', {
      violins: HOOK_2,
      flute: fold(transpose(HOOK_2, 12), 96),
      snap: HOOK_2,
      race: riff(H2_CHORDS),
      pound: low(H2_CHORDS),
      basses: push(H2_CHORDS),
      bass: push(H2_CHORDS),
      clay: clay(8),
      don: beat(DON, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_TURN)],
      shaker: beat(SHAKE, 8),
    }, 8),

    B: fit('B', {
      hornsSoft: UPSIDE,
      bells: BELLS,
      chimes: TOLL,
      violas: sustained(B_CHORDS, BAR, 1, 3),
      cellos: sustained(B_CHORDS, BAR, 0, 2),
      harp: riff(B_CHORDS),
      bass: chordLine(B_CHORDS, LONG, 2),
      clay: [...repeat(CLAY_TURN, 7), ...CLAY],
      don: beat(DON_HALF, 8),
      shaker: beat(SHAKE, 8),
    }, 8),

    C: fit('C', {
      horns: STABS,
      bones: transpose(STABS, -12),
      race: riff(C_CHORDS),
      pound: low(C_CHORDS),
      basses: push(C_CHORDS),
      bass: push(C_CHORDS),
      clay: clay(8),
      don: beat(DON, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_TURN)],
      ka: [...beat(SNARE, 7), ...hits(SNARE_TURN)],
      kick: beat(KICK, 8),
      crash: first(8),
    }, 8),

    K: fit('K', stopdown({
      cellos: [...SLOW_CELL, ...rest(2)],
      harp: [...rest(2), ...riff('G F#')],
      pound: [...rest(3), ...low('F#')],
      basses: [...rest(3), ...push('F#')],
      clay: [...repeat(CLAY_TURN, 2), ...CLAY, ...CLAY_TURN],
      don: [...rest(2), ...hits('x...x...x...x...'), ...hits('x.x.x.x.xxxxxxxx')],
    }, 4), 4),

    D: fit('D', {
      trumpets: transpose(HOOK_1, -12),
      violins: HOOK_1,
      flute: fold(transpose(HOOK_1, 12), 96),
      snap: HOOK_1,
      race: riff(H1_CHORDS),
      pound: low(H1_CHORDS),
      bones: push(H1_CHORDS, 2),
      basses: push(H1_CHORDS),
      bass: push(H1_CHORDS),
      clay: clay(8),
      don: beat(DON, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_TURN)],
      kick: beat(KICK, 8),
      crash: first(8),
    }, 8),

    D1: fit('D1', {
      trumpets: transpose(HOOK_2, -12),
      violins: HOOK_2,
      flute: fold(transpose(HOOK_2, 12), 96),
      snap: HOOK_2,
      bells: CELL_BELLS,
      race: riff(H2_CHORDS),
      pound: low(H2_CHORDS),
      bones: push(H2_CHORDS, 2),
      basses: push(H2_CHORDS),
      bass: push(H2_CHORDS),
      clay: clay(8),
      don: beat(DON, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_TURN)],
      kick: beat(KICK_FOUR, 8),
      crash: [...first(4), ...first(4)],
    }, 8),

    E: fit('E', {
      choir: sustained(E_CHORDS, BAR, 1, 4),
      violas: sustained(E_CHORDS, BAR, 1, 3),
      chimes: FROST,
      glass: drips(8),
      harp: riff(E_CHORDS),
      bass: chordLine(E_CHORDS, LONG, 2),
      don: [...rest(4), ...beat('x...x...x...x...', 2), ...beat('x.x.x.x.xxxxxxxx', 2)],
      kick: [...rest(6), ...beat(KICK_FOUR, 2)],
    }, 8),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'K', 'D', 'D1', 'E'],
  loopFrom: 1,
};
