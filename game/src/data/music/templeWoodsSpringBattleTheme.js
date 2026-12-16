import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, fills, stopdown, scatter,
} from './parts/chapter7.js';
import { ORCHESTRA } from './parts/usurper.js';

// "Heartwood" (draft, 9 December 2026): the Temple Woods' fight song while the woods are still in spring
// (chapter 7, act one's dungeon). It is built from the forest itself: a rustle of boughs that never stops
// (a harp running over the root and fifth), woodpecker KNOCKS (three clay-drum taps, then a rest) and a tune
// that climbs a cedar and tumbles down it. The old "Frost on the Steps" waits for when the woods are snowy
// (notes/music-backup-2026-12-09/).
//
// THE SCALE is the temple's own: E F# G B C (a Japanese hirajoshi colour: the minor second, the minor sixth),
// with a D only in the climb. E minor, fast, dark, never cheery.
//
// THE HOOK is the KNOCK: E, rest, rest, E, then up G and B (three knocks and a run), a leap to C and a fall
// through B G F# to home. Bar 5 starts the knock a fifth up and reaches C, then comes home. The second time
// it overreaches to D and E, the top of the tree, before tumbling back.
//
// THE RUSTLE is the engine: the harp rolls root, fifth, octave and a second over every chord, in 16ths, with
// the low strings galloping underneath in 3+3+2 and taiko on the downbeats.
//
// E minor. 4/4 at 148 (16 steps a bar; a bar is 1.62 s). The intro plays once (2 bars); then it loops from A,
// 60 bars, about 1m38s:
//   intro  2  the rustle and the knock alone
//   A      8  THE HOOK on flute and plucked violins over the rustle; taiko, clay drum
//   A1     8  the hook's overreach on violins; the low strings and snare join
//   B      8  THE CANOPY: the oboe climbs the scale looking up, half time, the rustle quiet
//   C      8  THE KNOCKERS: the hook's knocks stabbed by horns and trombones, 3+3+2, big drums
//   K      4  THE BREAK: the first cell alone and low; the drums wind up; a beat of nothing
//   D      8  THE DROP: the hook on trumpets, violins, flute; the bass drum on every beat
//   D1     8  the overreach; bells on the knock
//   E      8  THE BLOSSOM: the hook slow and sweet on bells and choir, the rustle thin; the taiko builds home

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Heartwood', name, section, bars, BAR);
const fold = (track, top) => track.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const first = (bars) => ['x', ...Array(bars * BAR - 1).fill('.')];
const beat = (pattern, bars) => repeat(hits(pattern), bars);

// --- Harmony, a bar each ---
const H1_CHORDS = 'Em Em C C Em Em D B';
const H2_CHORDS = 'Em Em C C Em Em Am B';
const B_CHORDS = 'C G Am Em C G D B';
const C_CHORDS = 'Em Em C C Am Am G B';
const E_CHORDS = 'Em C G D Em C B Em';

// --- THE HOOK, one token an 8th ---
const HOOK_1 = tune(`
  E4 - - E4 G4 - B4 - | C5 - B4 - G4 - F#4 - | E4 - - E4 G4 - B4 - | B4 - G4 - F#4 - E4 - |
  B4 - - B4 C5 - B4 - | G4 - F#4 - E4 - - - | C5 - B4 G4 - F#4 G4 - | E4 - - - . . . . |
`);
const HOOK_2 = tune(`
  E4 - - E4 G4 - B4 - | C5 - B4 - G4 - F#4 - | E4 - - E4 G4 - B4 - | B4 - G4 - F#4 - E4 - |
  B4 - - B4 C5 - D5 - | E5 - D5 - C5 - B4 - | G4 - F#4 - G4 - B4 - | E4 - - - . . . . |
`);

// --- THE CANOPY (B): looking up the trunk, the scale climbing ---
const CLIMB = tune(`
  E4 F#4 G4 B4 . C5 - - | G4 B4 C5 E5 . D5 - - | C5 - B4 - G4 - - - | E4 F#4 G4 B4 . C5 - - |
  E5 - D5 - C5 - B4 - | G4 - F#4 - E4 - B3 - | E4 - - - - - . . | . . . . . . . . |
`);
const LEAVES = transpose(tune(`
  E4 F#4 G4 B4 . C5 - - | . . . . . . . . | G4 B4 C5 E5 . D5 - - | . . . . . . . . |
  E4 F#4 G4 B4 . C5 - - | . . . . . . . . | E5 - D5 - C5 - B4 - | . . . . . . . . |
`), 12);

// --- THE KNOCKERS (C): the knocks stabbed, 3+3+2 ---
const STABS = tune(`
  E4 - - E4 - - G4 B4 | C5 - - - B4 - - - | E4 - - E4 - - D5 B4 | G4 - - - F#4 - - - |
  C5 - - C5 - - B4 G4 | F#4 - - - E4 - - - | C5 - - E5 - - D5 B4 | B4 - G4 - F#4 - - - |
`);

// --- THE BREAK (K): the first cell slow (a token a quarter) ---
const SLOW_CELL = melody('E3 G3 B3 C4 | . B3 - -', 4);

// --- THE BLOSSOM (E): the hook slow and sweet ---
const BLOSSOM = melody(`
  E4 G4 B4 - | C5 B4 G4 - | E4 G4 B4 - | C5 D5 E5 - |
  C5 B4 G4 F#4 | G4 - - - | F#4 G4 B4 - | E4 - - - |
`, 4);

// --- THE RUSTLE: root, fifth, octave and a second, 16ths, over each chord (no third, so it fits any chord) ---
const RUSTLE = [0, 7, 12, 7, 0, 7, 12, 14, 0, 7, 12, 7, 2, 7, 14, 12];
const rustle = (chords, octave = 3, floor = 52) => chords.split(/\s+/).flatMap((c) => (
  chordLine(c, RUSTLE, chordLine(c, [0], octave)[0] < floor ? octave + 1 : octave)));
// The gallop under it, low, 3+3+2.
const GALLOP = [0, '.', 0, 0, '.', 0, '.', 7, '.', 0, 0, '.', 0, '.', 7, 12];
const gallop = (chords, octave = 2, floor = 40) => chords.split(/\s+/).flatMap((c) => (
  chordLine(c, GALLOP, chordLine(c, [0], octave)[0] < floor ? octave + 1 : octave)));
const PUSH = [0, '-', '.', 0, '-', '.', 0, '-', 0, '-', '.', 0, '-', '.', 7, '-'];
const push = (chords, octave = 2) => chordLine(chords, PUSH, octave);
const LONG = [0, ...Array(9).fill('-'), 0, '-', '-', '-', 7, '-'];

// --- Drums: the clay drum knocks three and rests ---
const CLAY = [60, '.', '.', 64, '.', '.', 64, '.', 60, '.', '.', 64, '.', 65, 63, 64];
const CLAY_TURN = [60, '.', 63, '.', 60, 63, '.', 63, 60, 63, 63, 60, 63, 63, 63, 63];
const clay = (bars) => fills(CLAY, CLAY_TURN, bars, 4);
const DON = 'x..x..x.x..x..x.';
const DON_HALF = 'x.........x.....';
const SNARE = '....x.......x...';
const SNARE_TURN = '....x.......x.xx';
const KICK = 'x..x......x.....';
const KICK_FOUR = 'x...x...x...x...';
const SHAKE = 'x.xxx.xxx.xxx.xx';
const KNOCK_BELLS = transpose(tune(`
  E4 - - E4 G4 - B4 - | . . . . . . . . | E4 - - E4 G4 - B4 - | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | C5 B4 G4 F#4 . E4 - - | . . . . . . . . |
`), 12);
const drips = (bars) => scatter(bars, BAR, Array.from({ length: bars }, (_, b) => [b, [9, 11, 7, 13][b % 4], ['B6', 'G6', 'E6', 'F#6'][b % 4]]));
const TOLL = scatter(8, BAR, [[0, 0, 'E3'], [2, 0, 'C3'], [4, 0, 'E3'], [6, 0, 'B2']]);

export const TEMPLE_WOODS_SPRING_BATTLE_THEME = {
  title: 'Heartwood',
  bpm: 148,
  stepsPerBeat: 4,
  // Level with the other fight songs (tools/loudnessCheck.html).
  volume: 1.15,

  instruments: {
    flute: { sample: 'flute', volume: 0.3, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.1, humanize: { time: 0.006, volume: 0.08 } },
    oboe: { sample: 'oboe', volume: 0.3, attack: 0.05, release: 0.25, reverb: 0.4, pan: -0.1, humanize: { time: 0.006, volume: 0.08 } },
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
    // The rustle.
    harp: { sample: 'harp', volume: 0.22, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.004, volume: 0.15 } },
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
      harp: rustle('Em Em'),
      pound: gallop('Em Em'),
      clay: [...rest(1), ...CLAY_TURN],
      don: [...rest(1), ...hits('x...x...x...x...')],
    }, 2),

    A: fit('A', {
      flute: transpose(HOOK_1, 12),
      snap: HOOK_1,
      harp: rustle(H1_CHORDS),
      pound: gallop(H1_CHORDS),
      bass: push(H1_CHORDS),
      clay: clay(8),
      don: beat(DON, 8),
      shaker: beat(SHAKE, 8),
    }, 8),

    A1: fit('A1', {
      violins: HOOK_2,
      flute: fold(transpose(HOOK_2, 12), 96),
      snap: HOOK_2,
      harp: rustle(H2_CHORDS),
      race: gallop(H2_CHORDS, 3, 52),
      pound: gallop(H2_CHORDS),
      basses: push(H2_CHORDS),
      bass: push(H2_CHORDS),
      clay: clay(8),
      don: beat(DON, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_TURN)],
      shaker: beat(SHAKE, 8),
    }, 8),

    B: fit('B', {
      oboe: CLIMB,
      hornsSoft: transpose(CLIMB, -12),
      bells: LEAVES,
      chimes: TOLL,
      violas: sustained(B_CHORDS, BAR, 1, 3),
      cellos: sustained(B_CHORDS, BAR, 0, 2),
      harp: rustle(B_CHORDS),
      bass: chordLine(B_CHORDS, LONG, 2),
      clay: [...repeat(CLAY_TURN, 7), ...CLAY],
      don: beat(DON_HALF, 8),
      shaker: beat(SHAKE, 8),
    }, 8),

    C: fit('C', {
      horns: STABS,
      bones: transpose(STABS, -12),
      harp: rustle(C_CHORDS),
      race: gallop(C_CHORDS, 3, 52),
      pound: gallop(C_CHORDS),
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
      harp: [...rest(2), ...rustle('C B')],
      pound: [...rest(3), ...gallop('B')],
      basses: [...rest(3), ...push('B')],
      clay: [...repeat(CLAY_TURN, 2), ...CLAY, ...CLAY_TURN],
      don: [...rest(2), ...hits('x...x...x...x...'), ...hits('x.x.x.x.xxxxxxxx')],
    }, 4), 4),

    D: fit('D', {
      trumpets: HOOK_1,
      violins: transpose(HOOK_1, 12),
      flute: fold(transpose(HOOK_1, 12), 96),
      snap: HOOK_1,
      harp: rustle(H1_CHORDS),
      race: gallop(H1_CHORDS, 3, 52),
      pound: gallop(H1_CHORDS),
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
      trumpets: HOOK_2,
      violins: transpose(HOOK_2, 12),
      flute: fold(transpose(HOOK_2, 12), 96),
      snap: HOOK_2,
      bells: KNOCK_BELLS,
      harp: rustle(H2_CHORDS),
      race: gallop(H2_CHORDS, 3, 52),
      pound: gallop(H2_CHORDS),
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
      chimes: BLOSSOM,
      bells: transpose(BLOSSOM, 12),
      glass: drips(8),
      harp: rustle(E_CHORDS),
      bass: chordLine(E_CHORDS, LONG, 2),
      don: [...rest(4), ...beat('x...x...x...x...', 2), ...beat('x.x.x.x.xxxxxxxx', 2)],
      kick: [...rest(6), ...beat(KICK_FOUR, 2)],
    }, 8),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'K', 'D', 'D1', 'E'],
  loopFrom: 1,
};
